import { toast } from "react-hot-toast";

interface ConfirmToastProps {
    message: string;
    onConfirm: () => void;
    confirmText?: string;
    cancelText?: string;
}

export const confirmToast = ({
    message,
    onConfirm,
    confirmText = "Yes",
    cancelText = "Cancel",
}: ConfirmToastProps) => {
    toast.custom((t) => (
        <div className={`bg-white dark:bg-gray-900 shadow-lg rounded-lg p-4 flex flex-col gap-3 w-80 ${t.visible ? 'animate-enter' : 'animate-leave'}`}>
            <span className="text-gray-800 dark:text-gray-200">{message}</span>
            <div className="flex gap-2 justify-end">
                <button
                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    onClick={() => {
                        toast.dismiss(t.id);
                        onConfirm();
                    }}
                    disabled={!t.visible}
                >
                    {confirmText}
                </button>
                <button
                    className="px-3 py-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded hover:bg-gray-400 disabled:opacity-50"
                    onClick={() => toast.dismiss(t.id)}
                    disabled={!t.visible}
                >
                    {cancelText}
                </button>
            </div>
        </div>
    ));
};
