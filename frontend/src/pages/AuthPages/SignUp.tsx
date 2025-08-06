import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../../components/auth/SignUpForm";

export default function SignUp() {
  return (
    <>
      <PageMeta
        title="EmPowerSignUp Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is EmPowerSignUp Tables Dashboard page for TailAdmin - EmPowerTailwind CSS Admin Dashboard Template"
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
