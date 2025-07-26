import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
// import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table";
import axios from "axios";
import { PencilIcon, TrashBinIcon } from "../../../icons";
import { Modal } from "../../../components/ui/modal";
import { useModal } from "../../../hooks/useModal";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import Button from "../../../components/ui/button/Button";
import moment from 'moment';
import TextArea from "../../../components/form/input/TextArea";
import { Bounce, toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import DatePicker from "../../../components/form/date-picker";
import { useAuth } from "../../../context/AuthContext";

interface DailySheet {
    id: number;
    userId: number,
    month: string,
    date: string,
    workingHours: string,
    taskDescription: string,
    user: {
        id: number,
        firstName: string,
        lastName: string,
        email: string,
        role?: string,
        designation?: string
    };
}

const emptySheet: DailySheet = {
    id: 0,
    userId: 0,
    month: "",
    date: "",
    workingHours: "",
    taskDescription: "",
    user: {
        id: 0,
        firstName: "",
        lastName: "",
        email: "",
        role: "",
        designation: ""
    }
};

interface User {
    id: number,
    firstName: string,
    lastName: string,
    email: string,
    role?: string,
    designation?: string
    status: string
}
// Define the table data using the interface

export default function TimeSheet() {
    const [tableData, setTableData] = useState<DailySheet[]>([])
    const [users, setUsers] = useState<User[]>([]);
    const [singleSheet, setSingleSheet] = useState<DailySheet>(emptySheet);
    const [update, setUpdate] = useState(false)
    const {user} = useAuth();
    console.log(user)
    useEffect(() => {
        axios.get("/timeSheet")
            .then(res => {
                setTableData(res?.data || [])
            })
        axios.get("user")
            .then(res => {
                setUsers(res.data || [])
            })
    }, [update])
    const handleEdit = (item: DailySheet) => {
        console.log(users)
        setSingleSheet(item)
        openModal();
    }
    const { isOpen, openModal, closeModal } = useModal();
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSingleSheet({
            ...singleSheet,
            [e.target.name]: e.target.value,
        });
    };
    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        if (singleSheet.id !== 0) {
            axios.put(`/timeSheet/${singleSheet?.id}`, singleSheet)
                .then(res => {
                    console.log(res)
                    toast.success("Time Sheet Updated Successfully !")
                    closeModal();
                    setUpdate(!update)
                    setSingleSheet(emptySheet);
                })
                .catch(err => {
                    console.log(err)
                    toast.error("Something went wrong !")
                })

        } else {
            axios.post(`/timeSheet/`, {...singleSheet, userId:user?.id})
                .then(res => {
                    console.log(res)
                    toast.success("Time Sheet Updated Successfully !")
                    closeModal();
                    setUpdate(!update)
                    setSingleSheet(emptySheet);
                })
                .catch(err => {
                    console.log(err)
                    toast.error("Something went wrong !")
                })

        }
    };
    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            try {
                await axios.delete(`/timeSheet/${id}`);
                toast.success("Time Sheet deleted successfully!", {
                    style: { zIndex: 100000 },
                });
                setUpdate(!update)
            } catch (error) {
                console.error(error);
                toast.error("Failed to delete Time Sheet!", {
                    style: { zIndex: 100000 },
                });
            }
        }
    };
    const handleSearch = (_e: string) => {

    }
    const modalClose = () => {
        closeModal();
        setSingleSheet(emptySheet);
    }
    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                transition={Bounce}
                style={{ zIndex: 100000 }}
            />
            <PageMeta
                title="Time Sheets"
                description="This is React.js Basic Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
            />
            {/* <PageBreadcrumb pageTitle="" /> */}
            <div className="space-y-6">
                <ComponentCard title="Time Sheet">
                    <div className="flex w-full justify-between items-center mb-4">

                        <input
                            type="text"
                            placeholder="Search user or task..."
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full max-w-sm rounded-md border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-white/[0.05] dark:bg-white/[0.03] dark:text-white"
                        />
                        <Button onClick={openModal} className="ml-4" size="sm" type="submit">
                            Add
                        </Button>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
                        <div className="max-w-full overflow-x-auto">
                            <Table>
                                {/* Table Header */}
                                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                                    <TableRow>
                                        <TableCell
                                            isHeader
                                            className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                                        >
                                            User
                                        </TableCell>
                                        <TableCell
                                            isHeader
                                            className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                                        >
                                            Date
                                        </TableCell>
                                        <TableCell
                                            isHeader
                                            className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                                        >
                                            Working Hours
                                        </TableCell>
                                        <TableCell
                                            isHeader
                                            className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                                        >
                                            Details
                                        </TableCell>
                                        <TableCell
                                            isHeader
                                            className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                                        >
                                            Action
                                        </TableCell>
                                    </TableRow>
                                </TableHeader>

                                {/* Table Body */}
                                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                                    {tableData.length > 0 && tableData.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="px-5 py-4 sm:px-6 text-start">
                                                <div className="flex items-center gap-3">
                                                    {/* <div className="w-10 h-10 overflow-hidden rounded-full">
                                            <img
                                                width={40}
                                                height={40}
                                                src={order.user.image}
                                                alt={order.user.name}
                                            />
                                        </div> */}
                                                    <div>
                                                        <span className="block font-medium text-gray-800 text-theme-sm dark:text-white/90">
                                                            {order.user.firstName} {order.user.lastName}
                                                        </span>
                                                        <span className="block text-gray-500 text-theme-xs dark:text-gray-400">
                                                            {order.user.designation}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                                                {order.date}
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                                                {order.workingHours} Hours
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                                                {order.taskDescription}
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                                <div className="flex gap-2 items-center">
                                                    <PencilIcon onClick={() => handleEdit(order)} className="w-6 h-6 text-gray-700 cursor-pointer" />
                                                    <TrashBinIcon onClick={() => handleDelete(order?.id)} className="w-6 h-6 text-red-700 cursor-pointer" />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </ComponentCard>
            </div>
            <Modal isOpen={isOpen} onClose={modalClose} className="max-w-[700px] m-4">
                <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
                    <div className="px-2 pr-14">
                        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                            {singleSheet?.id > 0 ? "Edit" : "Add"} Time Sheet Date of : {moment(singleSheet?.date || new Date()).format("DD/MM/YYYY")}
                        </h4>
                        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
                            Update your time sheet up-to-date.
                        </p>
                    </div>
                    <form onSubmit={handleSave} className="flex flex-col">
                        <div className="custom-scrollbar h-[490px] overflow-y-auto px-2 pb-3">
                            <div>
                                {/* <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
                                    Social Links
                                </h5> */}

                                <div className="grid grid-cols-1 gap-x-6 gap-y-5 mt-6">
                                    <div>
                                        <DatePicker
                                            id="date-picker"
                                            label="Date"
                                            placeholder="Select a date"
                                            defaultDate={singleSheet?.date || new Date()}
                                            onChange={(_dates, currentDateString) => {
                                                setSingleSheet({...singleSheet, date:currentDateString})
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <Label>Working Hours</Label>
                                        <Input type="text" onChange={handleChange} name="workingHours" value={singleSheet?.workingHours} />
                                    </div>

                                    <div>
                                        <Label>Description</Label>
                                        <TextArea
                                            value={singleSheet?.taskDescription}
                                            name="taskDescription"
                                            onChange={(e) => setSingleSheet({ ...singleSheet, taskDescription: e })}
                                            rows={9}
                                        />
                                    </div>

                                </div>
                            </div>

                        </div>
                        <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
                            <Button size="sm" variant="outline" onClick={modalClose}>
                                Close
                            </Button>
                            <Button size="sm" type="submit">
                                Save
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>
        </>

    );
}
