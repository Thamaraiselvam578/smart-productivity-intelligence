"use client"

import { Session, sessionType } from '@/context/Session'
import { axiosInstance } from '@/utils/apiUtils'
import React, { useEffect, useState } from 'react'

type Props = React.PropsWithChildren<{ session: any | null }>

type User = {
    id: number,
    employee_id: string,
    first_name: string,
    last_name: string,
    avatar: string,
    role: string,
    office_mail: string,
    personal_mail: string,
    phone_no: string,
    dob: Date | string,
    address: string,
    created_at: Date | string,
    updated_at: Date | string,
    domain: Domain | null,
    designation?: Designation | null
}

type Domain = {
    id: number,
    domain_name: string,
}

type Designation = {
    id: number,
    designation_name: string,
}

const SessionProvider = ({ children }: Props) => {
    const [session, setSession] = useState<{ user: User }>({ user: { ...sessionType } });

    const getSessionUser = async () => {
        try {
            const { data: { data } } = await axiosInstance.get('/api/refresh');
            if (data) {
                setSession({
                    user: {
                        id: data.user.id || 0,
                        employee_id: data.user.employee_id || "",
                        first_name: data.user.first_name || "",
                        last_name: data.user.last_name || "",
                        avatar: data.user.avatar || "",
                        role: data.user.role || "",
                        office_mail: data.user.office_mail || "",
                        personal_mail: data.user.personal_mail || "",
                        phone_no: data.user.phone_no || "",
                        dob: data.user.dob || "",
                        address: data.user.address || "",
                        created_at: data.user.created_at || "",
                        updated_at: data.user.updated_at || "",
                        domain: data.user.domain ? data.user.domain : null,
                        designation: data.user.designation ? data.user.designation : null
                    }
                });
            }
        } catch (error) {
            console.error('Failed to fetch session:', error);
        }
    };

    useEffect(() => {
        getSessionUser();
    }, []);

    return (
        <Session.Provider value={{ session: session.user, updateSession: getSessionUser }}>
            {session?.user?.id ? children : null}
        </Session.Provider>
    );
};

export default SessionProvider