"use client"
import { getSession } from '@/lib/lib'
import React, { useEffect, useState } from 'react'

type Props = {}

const useSession = (props: Props) => {
    const [session, setSession] = useState(null)

    const updateSession = async () => {
        try {

            console.log("run")
            const session = await getSession()
            if (!session) return


        } catch (error) {
            console.error('error: ', error);
        }
    }

    useEffect(() => {
        updateSession()
    }, [])

    return session
}

export default useSession