import { ConfigDrawer } from '@/components/config-drawer';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { DataTable } from '@/components/reused/table/data-table';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import { NotificationBell } from '@/components/notification-bell';
import { useColumns } from './components/columns'
import Add from './components/add'
import { useGenders } from './hooks/useGenders'

const GendersPage = () => {
    const columns = useColumns()
    const { data: genders = [], isLoading } = useGenders()
    return (
        <div>
            <Header fixed>
                <Search />
                <div className='ms-auto flex items-center space-x-4'>
                    <ThemeSwitch />
                    <NotificationBell />
                    <ConfigDrawer />
                    <ProfileDropdown />
                </div>
            </Header>
            <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
                <div className='flex flex-wrap items-end justify-between gap-2'>
                    <div>
                        <h2 className='text-2xl font-bold tracking-tight'>Gender List</h2>
                        <p className='text-muted-foreground'>
                            Gender Management
                        </p>
                    </div>


                    <Add />
                </div>
            
                <DataTable data={genders} columns={columns} isLoading={isLoading} />
            </Main>
        </div>
    );
};

export default GendersPage;