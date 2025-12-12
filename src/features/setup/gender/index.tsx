import { ConfigDrawer } from '@/components/config-drawer';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { DataTable } from '@/components/reused/table/data-table';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import { useColumns } from './components/columns';
import http from '@/utils/BaseURL';
import { useQuery } from '@tanstack/react-query';
 
import Add from './components/add';



const GendersPage = () => {
    const columns = useColumns()
    const { data: genders = [] ,isLoading} = useQuery({
        queryKey: ["genders"],
        queryFn: async () => {
            const res = await http.get("/Genders");
            return res?.data;
        },
    });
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
                        <h2 className='text-2xl font-bold tracking-tight'>Gender List</h2>
                        <p className='text-muted-foreground'>
                            Gender Management
                        </p>
                    </div>


                    <Add />
                </div>
            
                <DataTable data={genders} columns={columns} />
            </Main>
        </div>
    );
};

export default GendersPage;