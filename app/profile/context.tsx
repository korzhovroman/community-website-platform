"use client";
import {createContext,useContext,type ReactNode} from "react";
import {type CommunityProfile} from "./model";
const Context=createContext<CommunityProfile | null>(null);
export function ProfileProvider({profile,children}:{profile:CommunityProfile | null;children:ReactNode}){return <Context.Provider value={profile}>{children}</Context.Provider>;}
export const useCommunityProfile=()=>useContext(Context);
