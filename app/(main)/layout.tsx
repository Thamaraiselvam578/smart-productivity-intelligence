import React from 'react'
import { getSession } from '@/lib/lib'
import SessionProvider from '@/components/session-provider'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'
import AppShell from '@/components/app-shell'

export const metadata: Metadata = {
    title: "IntliTracker",
    description: "Smart Workforce Attendance, Reporting & Productivity Intelligence",
};

const MainLayout = async (props: React.PropsWithChildren) => {
    const session = await getSession()
    if (!session) return redirect("/auth")

    return (
        <SessionProvider session={session ? session : null}>
            <AppShell>{props.children}</AppShell>
        </SessionProvider>
    )
}

export default MainLayout
