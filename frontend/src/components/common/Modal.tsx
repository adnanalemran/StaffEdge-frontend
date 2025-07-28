import { useRef, ReactNode, CSSProperties } from "react";
import { Modal as ReactModal } from "react-responsive-modal";
import { RxCross2 } from "react-icons/rx";
import "react-responsive-modal/styles.css";
import "./Modal.css";
import { twMerge } from "tailwind-merge";

interface ModalProps {
    children: ReactNode;
    isOpen: boolean;
    onClose: () => void;
    closeOnOverlayClick?: boolean;
    closeOnEsc?: boolean;
    center?: boolean;
    size?: "sm" | "md" | "lg" | "xl";
    style?: CSSProperties;
    [key: string]: unknown;
}

export const Modal = ({
    children,
    isOpen,
    onClose,
    closeOnOverlayClick = true,
    closeOnEsc = true,
    center = true,
    size = "md",
    style = {},
    ...props
}: ModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    return (
        <ReactModal
            {...props}
            modalId="modal"
            open={isOpen}
            onClose={onClose}
            blockScroll
            closeOnEsc={closeOnEsc}
            closeOnOverlayClick={closeOnOverlayClick}
            center={center}
            showCloseIcon={false}
            container={modalRef.current}
            classNames={{
                modal: "modal-" + size,
            }}
            styles={{
                root: {
                    zIndex: `9999 !important`,
                },
                modal: {
                    borderRadius: "10px",
                    padding: "0px",
                    zIndex: `9999 !important`,
                    overflow: "hidden",
                    ...style,
                },
            }}
        >
            {children}
        </ReactModal>
    );
};

interface BodyProps {
    children: ReactNode;
    className?: string;
    styles?: CSSProperties;
}

const Body = ({ children, className = "", styles = {} }: BodyProps) => {
    return (
        <div
            style={{
                ...styles,
            }}
            className={`modal-body ${className}`}
        >
            {children}
        </div>
    );
};

interface FooterProps {
    children: ReactNode;
    className?: string;
    styles?: CSSProperties;
}

const Footer = ({ children, className = "", styles = {} }: FooterProps) => {
    return (
        <div
            style={{
                display: "flex",
                justifyContent: "end",
                gap: "15px",
                alignItems: "center",
                padding: "10px 15px",
                borderTop: "1px solid #c3c3c3",
                ...styles,
            }}
            className={className}
        >
            {children}
        </div>
    );
};

interface HeaderProps {
    children: ReactNode;
    onClose: () => void;
    isShowCloseIcon?: boolean;
    className?: string;
    styles?: CSSProperties;
}

const Header = ({
    children,
    onClose,
    isShowCloseIcon = true,
    className = "",
    styles = {},
}: HeaderProps) => {
    return (
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "15px",
                borderBottom: "1px solid #c3c3c3",
                ...styles,
            }}
            className={className}
        >
            {children}
            {isShowCloseIcon && (
                <span
                    style={{
                        cursor: "pointer",
                    }}
                >
                    <RxCross2
                        className="text-slate-600"
                        size={20}
                        onClick={onClose}
                    />
                </span>
            )}
        </div>
    );
};

interface TitleProps {
    children: ReactNode;
    className?: string;
    styles?: CSSProperties;
}

const Title = ({ children, className = "", styles = {} }: TitleProps) => {
    return (
        <h2
            style={{
                fontSize: "18px",
                fontWeight: "500",
                margin: "0",
                padding: "0",
                ...styles,
            }}
            className={twMerge(className, "text-slate-700")}
        >
            {children}
        </h2>
    );
};

Modal.Title = Title;
Modal.Header = Header;
Modal.Body = Body;
Modal.Footer = Footer;
