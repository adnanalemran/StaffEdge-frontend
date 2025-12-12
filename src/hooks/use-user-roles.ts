export const userRoles = [
    { id: 1, name: 'Admin' },
    { id: 2, name: 'Employee' },
    { id: 3, name: 'Unknown' },
    { id: 4, name: 'UnAuthorized' },
]

export function useUserRoles() {
    return {
        data: userRoles,
        isLoading: false,
    }
}
