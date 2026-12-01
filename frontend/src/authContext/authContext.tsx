import { createContext, useContext, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetcher } from "../api";

type User = {
    id : string,
    email: string
}

type authContextType = {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    logout: () => void;
}

const AuthContext = createContext<authContextType | null> (null);

export const AuthProvider = ({ children } : { children: React.ReactNode }) => {
    const queryClient = useQueryClient();


    const {
        data: user,
        isLoading,
        status,
        fetchStatus,
    } = useQuery({
        queryKey: ["authUser"],
        queryFn: async () => {

            const response = await apiFetcher("/api/v1/auth/me");


            if (!response.ok) {
                throw new Error("Authentication failed");
            }

            const result = await response.json();

            return result.data.user as User;
        },
        retry: false,
        enabled: !!localStorage.getItem("token"),
    });


    const logout = () => {
        localStorage.removeItem("token");
        queryClient.clear();
    };

    return (
        <AuthContext.Provider
            value={{
                user: user ?? null,
                isAuthenticated: !!user,
                isLoading,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
    export const useAuth = () => {
        const context = useContext(AuthContext);

        if(!context) {
            throw new Error('useAuth must be used inside AuthProvider')
        }

        return context;
}