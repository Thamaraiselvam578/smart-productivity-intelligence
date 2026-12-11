
import { Session } from "@/context/Session"
import { deleteSession } from "@/lib/lib"
import { useContext } from "react"

export const useAuth = () => {
    const { session } = useContext(Session)
    return {
        user: session,
        admin: session.role === "admin",
        logout: () => deleteSession()
    }
}