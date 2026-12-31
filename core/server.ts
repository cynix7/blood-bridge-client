import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export const getSession = async () => {
    "use server"
    const session = await auth.api.getSession({
        headers: await headers()
    })
    return session
}

export const getToken = async () => {
    const session = await getSession();
    if (!session || !session.session?.token) {
        redirect("/unauthorized");
    }
    // The backend verifies JWTs against our JWKS (/api/auth/jwks), so
    // exchange the session for a JWT (issued by better-auth's `jwt`
    // plugin) instead of sending the opaque session token.
    const { token } = await auth.api.getToken({ headers: await headers() });
    return token;
}

export const protectedMutation = async (api: string, method: string, data?: unknown) => {
    const token = await getToken();
    const res = await fetch(api, {
        method: method,
        headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`
        },
        body: data ? JSON.stringify(data) : null
    })

    if(res.status===401 || res.status===403){
        redirect("/unauthorized")
    }
    return res;
}