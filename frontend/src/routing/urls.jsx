import {BrowserRouter,Routes,Route} from 'react-router-dom'
import App from '../App'
import Manager from '../managers/manager'
import MangerDashboard from '../managers/managerdashboard'
import ManagerTeam from '../managers/teammembers'
import Teamleadlogin from '../teamlead/login'
import TeamleadDashboard from '../teamlead/dashboard'
import AddEmployee from '../teamlead/addemp'
import EmployeeDashboard from '../employee/dashboard'
import EmployeeLogin from '../employee/employeelogin'
function Urls(){
    return(
<BrowserRouter>
<Routes>
    <Route path='/' element={<App/>}/>
    <Route path='/managerlogin' element={<Manager/>}/>
    <Route path='/managerdashboard'element={<MangerDashboard/>}/>
<Route path='/managerteam' element={<ManagerTeam/>}/>
<Route path='/teamleadlogin' element={<Teamleadlogin/>}/>
<Route path='/teamleaddashboard' element={<TeamleadDashboard/>}/>
<Route path='/addemployee' element={<AddEmployee/>}/>
<Route path='/employeedashboard' element={<EmployeeDashboard/>}/>
<Route path='/employeelogin' element={<EmployeeLogin/>}/>
</Routes>
</BrowserRouter>
    )
}
export default Urls