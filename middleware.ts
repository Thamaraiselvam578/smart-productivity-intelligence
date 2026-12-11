import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from './lib/lib'

export async function middleware(request: NextRequest) {
    const session = await updateSession(request)

    if (!session && !request.nextUrl.pathname.startsWith('/auth')) {
        return NextResponse.redirect(new URL('/auth', request.url))
    }

    if (session?.user?.role != 'admin' && protectedRoutes.includes(request.nextUrl.pathname)) {
        return NextResponse.redirect(new URL('/', request.url))
    }
    return session?.response
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
}

const protectedRoutes = [
    '/others/settings',
]