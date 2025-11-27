 
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
 
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { DataTable } from '@/components/reused/table/data-table'
 

export function Users() {

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await http.get("/Users");
      return res?.data;
    },
  });
 

  return (
   <>gender</>
  )
}
