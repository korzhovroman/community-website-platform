"""Verify a locally prepared source archive without extracting or executing it.

Python 3 standard library only. This is a contributor/CI check, not an app runtime
requirement. Run from the source root: python3 deploy/verify-release.py dist/source
"""
import hashlib
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import sys
import tarfile


PUBLIC_ROOT_FILES = {
    '.env.example',
    '.gitignore',
    'CHANGELOG.md',
    'CODE_OF_CONDUCT.md',
    'CONTRIBUTING.md',
    'FEATURES.md',
    'LICENSE',
    'README.md',
    'README.pl.md',
    'README.uk.md',
    'RELEASE-MANIFEST.json',
    'SECURITY.md',
    'SPECIFICATION.md',
    'SUPPORT.md',
    'UPSTREAM-MANIFEST.json',
    'components.json',
    'eslint.config.mjs',
    'instrumentation.ts',
    'next-env.d.ts',
    'next.config.ts',
    'package-lock.json',
    'package.json',
    'postcss.config.mjs',
    'proxy.ts',
    'tsconfig.json',
}
PUBLIC_DIRECTORIES = {
    '.github',
    'app',
    'components',
    'deploy',
    'docs',
    'hooks',
    'lib',
    'public',
    'supabase',
    'vendor',
}


def verify(destination, root):
    package = json.loads((root / 'package.json').read_text())
    base = 'community-website-platform-' + package['version']
    archive = destination / (base + '.tar.gz')
    expected = (destination / (base + '.tar.gz.sha256')).read_text().split()
    assert len(expected) == 2 and expected[1] == archive.name, 'Invalid checksum sidecar'
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == expected[0], 'Archive checksum mismatch'
    contents = {}
    seen = set()
    with tarfile.open(archive, 'r:gz') as source:
        for member in source:
            name = member.name
            assert name == base or name.startswith(base + '/'), 'Unexpected archive root'
            assert name not in seen, 'Duplicate archive member'
            seen.add(name)
            parts = PurePosixPath(name).parts
            assert '..' not in parts and not name.startswith('/'), 'Unsafe archive path'
            assert member.isfile() or member.isdir(), 'Links and special files are forbidden'
            assert member.uid == member.gid == 0, 'Host-specific archive ownership'
            assert not any(part.startswith('._') for part in parts), 'Host metadata in archive'
            if member.isfile():
                relative = name[len(base) + 1:]
                assert not set(PurePosixPath(relative).parts) & {
                    'node_modules', '.next', '.git', 'backups', 'exports', 'releases'
                }, 'Runtime directory in archive'
                assert not any(part.startswith('.env') and part != '.env.example'
                               for part in PurePosixPath(relative).parts), 'Private environment in archive'
                assert (relative in PUBLIC_ROOT_FILES or
                        '/' in relative and relative.split('/', 1)[0] in PUBLIC_DIRECTORIES), 'Unexpected source root'
                assert relative not in {'deploy/LOCAL-CHECKS.md', '.community-server.json',
                                        '.community-maintenance.json'}, 'Private file in archive'
                assert not re.search(r'\.(?:log|pem|key|p12|pfx|dump|sqlite|db|csv|jsonl|ndjson|bak|backup)$', relative), 'Private artifact in archive'
                data = source.extractfile(member).read()
                assert not re.search(rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sb_secret_[a-zA-Z0-9_-]{20,}|SUPABASE_SERVICE_ROLE_KEY\s*=\s*["\x27]?eyJ', data), 'Possible secret in archive'
                contents[relative] = data
    manifest = json.loads(contents['RELEASE-MANIFEST.json'])
    assert manifest['name'] == base and manifest['version'] == package['version'], 'Wrong manifest version'
    entries = manifest['files']
    paths = [entry['path'] for entry in entries]
    assert len(paths) == len(set(paths)), 'Duplicate manifest entry'
    assert set(contents) == set(paths) | {'RELEASE-MANIFEST.json'}, 'Manifest/archive contents mismatch'
    for entry in entries:
        name = entry['path']
        data = contents[name]
        assert len(data) == entry['size'], 'Manifest size mismatch'
        assert hashlib.sha256(data).hexdigest() == entry['sha256'], 'Manifest hash mismatch'
        assert (root / name).read_bytes() == data, 'Archive differs from current source: ' + name
    required = {
        'LICENSE', 'package.json', 'package-lock.json', '.env.example',
        'README.md', 'README.uk.md', 'README.pl.md', 'CONTRIBUTING.md',
        'SECURITY.md', 'SUPPORT.md', 'CODE_OF_CONDUCT.md', 'CHANGELOG.md',
        'docs/SELF-HOSTING.md', 'docs/BACKUP-RESTORE.md',
        'docs/RELEASE-NOTES.md', '.github/workflows/ci.yml',
        '.github/ISSUE_TEMPLATE/bug_report.yml', '.github/pull_request_template.md',
        'deploy/verify-release.py'
    }
    assert required <= set(contents), 'Required public files are missing'
    links = 0
    for name, data in contents.items():
        if not name.endswith('.md'):
            continue
        for target in re.findall(r'\[[^\]]+\]\(([^)]+)\)', data.decode()):
            if ':' in target or target.startswith('#'):
                continue
            target = target.split('#')[0].strip('<>')
            if target:
                resolved = posixpath.normpath(posixpath.join(posixpath.dirname(name), target))
                assert resolved in contents, 'Broken documentation link: ' + name + ' -> ' + target
                links += 1
    print('Verified:', len(entries), 'source files,', links,
          'documentation links, checksum, manifest and private-file exclusions.')


if __name__ == '__main__':
    try:
        assert len(sys.argv) == 2, 'Usage: python3 deploy/verify-release.py <distribution-directory>'
        verify(Path(sys.argv[1]), Path(__file__).resolve().parent.parent)
    except (AssertionError, KeyError, OSError, ValueError, tarfile.TarError) as error:
        print('Distribution verification failed:', str(error), file=sys.stderr)
        sys.exit(1)
