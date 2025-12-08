 import { ConfigDrawer } from '@/components/config-drawer';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { DataTable } from '@/components/reused/table/data-table';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
 
import http from '@/utils/BaseURL';
import { useQuery } from '@tanstack/react-query';
 
 


const Weekend = () => {
    return (
          <div>
            <Header fixed>
                <Search />
                <div className='ms-auto flex items-center space-x-4'>
                    <ThemeSwitch />
                    <ConfigDrawer />
                    <ProfileDropdown />
                </div>
            </Header>
            <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
                            <div className='flex flex-wrap items-end justify-between gap-2'>
                                <div>
                                    <h2 className='text-2xl font-bold tracking-tight'>Weekend List</h2>
                                    <p className='text-muted-foreground'>
                                        Manage weekends here.
                                    </p>
                                </div>
                            </div>
                         
                                <DataTable
                                    columns={[
                                        {
                                            accessorKey: 'day',
                                            header: 'Day',
                                        },
                                        {
                                            accessorKey: 'isWeekend',
                                            header: 'Is Weekend',
                                            cell: ({ row }) => (
                                                <span>{row.original.isWeekend ? 'Yes' : 'No'}</span>
                                            ),
                                        },
                                        {
                                            accessorKey: 'actions',
                                            header: 'Actions',
                                            cell: ({ row }) => (
                                                <button
                                                    onClick={() => {
                                                        // Toggle weekend status
                                                        console.log('Toggle weekend for', row.original.day);
                                                    }}
                                                    className='text-sm text-blue-600 hover:text-blue-800'
                                                >
                                                    Turn {row.original.isWeekend ? 'Off' : 'On'}
                                                </button>
                                            ),
                                        },
                                    ]}
                                    data={[
                                        { day: 'Saturday', isWeekend: true },
                                        { day: 'Sunday', isWeekend: true },
                                        { day: 'Monday', isWeekend: false },
                                        { day: 'Tuesday', isWeekend: false },
                                        { day: 'Wednesday', isWeekend: false },
                                        { day: 'Thursday', isWeekend: false },
                                        { day: 'Friday', isWeekend: false },
                                    ]}
                                />
                        </Main>
        </div>
    );
};

export default Weekend;