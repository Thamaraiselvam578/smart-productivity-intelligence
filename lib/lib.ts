"use server"

import { jwtVerify, SignJWT, JWTVerifyResult, decodeJwt, errors } from 'jose';
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { NextRequest, NextResponse } from "next/server"

const secureCookie =
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.NEXT_APP_LIVE_SERVER_URL?.startsWith("https://"));

export const decrypt = async (token: string): Promise<any | null> => {
    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET as string)
        const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] })
        return payload
    } catch (error) {
        if (error instanceof errors.JWTExpired) {
            return "TOKEN_EXPIRED"
        }
        return null
    }
}

export const encrypt = async (payload: any, expireTimedAt = "1h"): Promise<string> => {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET as string)
    const token = await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(expireTimedAt)
        .sign(secret)
    return token
}

export const updateSession = async (request: NextRequest): Promise<{ response: NextResponse, user: any } | null> => {
    const sessionToken = request.cookies.get("session")?.value
    if (!sessionToken) return null

    const decrypted = await decrypt(sessionToken)
    if (!decrypted || decrypted === "TOKEN_EXPIRED") return null

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const response = NextResponse.next()

    response.cookies.set({
        name: 'session',
        value: await encrypt(decrypted),
        httpOnly: true,
        sameSite: 'lax',
        expires: expiresAt,
        secure: secureCookie
    })

    return { response, user: decrypted }
}

export const getSession = async (): Promise<any | null> => {
    const sessionCookies = await cookies()
    const sessionToken = sessionCookies.get('session')?.value
    if (!sessionToken) return null
    const decrypted = await decrypt(sessionToken)

    if (!decrypted || decrypted === "TOKEN_EXPIRED") return null

    return decrypted
}


export const createSession = async (payload: any): Promise<string> => {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const session = await encrypt({ ...payload });

    const appCookies = await cookies();
    appCookies.set({
        name: 'session',
        value: session,
        expires: expiresAt,
        httpOnly: true,
        sameSite: 'lax',
        secure: secureCookie
    });
    return session;
}

export const deleteSession = async (): Promise<void> => {
    const appCookies = await cookies()
    appCookies.delete('session')
    redirect("/auth")
}