'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { sendEmailOTP, verifySecret } from "@/lib/actions/user.action";

const OTPModal = ({accountId, email}:{accountId: string, email: string}) => {
    const[isOpen, setIsOpen] = useState(true);
    const[password, setPassword] = useState("");
    const[isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    
    const handleSubmit = async(e: React.MouseEvent<HTMLButtonElement>)=>{

        e.preventDefault();
        
        setIsLoading(true);        
        try{

            const sessionId = await verifySecret({accountId:accountId,password:password});
            if(sessionId) router.push("/");

        } catch (error) {
            console.log("Failed to verify OTP",error);
        }
        

        setIsLoading(false);
    }

    const handleResendOtp = async()=>{
        
        await sendEmailOTP({email});

    }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        
        <AlertDialogContent className="shad-alert-dialog">
            <AlertDialogHeader className="relative flex flex-col items-center justify-center gap-2">
            <AlertDialogTitle className="h2 text-center">
                Enter your OTP
                <Image 
                    src="/assets/icons/close-dark.svg" 
                    alt="close"
                    width={20}
                    height={20}
                    className="otp-close-button"
                    onClick={() => setIsOpen(false)}
                />
            </AlertDialogTitle>
            <AlertDialogDescription className="subtitle-2 text-center text-light-100">
                We have sent a verification code to <span className="pl-1 text-brand">{email}</span>
            </AlertDialogDescription>
            </AlertDialogHeader>

            <InputOTP maxLength={6} value={password} onChange={setPassword}>
                <InputOTPGroup className="shad-otp">
                    <InputOTPSlot index={0} className="shad-otp-slot" />
                    <InputOTPSlot index={1} className="shad-otp-slot" />
                    <InputOTPSlot index={2} className="shad-otp-slot" />
                    <InputOTPSlot index={3} className="shad-otp-slot" />
                    <InputOTPSlot index={4} className="shad-otp-slot" />
                    <InputOTPSlot index={5} className="shad-otp-slot" />
                </InputOTPGroup>
            </InputOTP>

            <AlertDialogFooter>
                <div className="flex w-full flex-col gap-4">
                    
                    <AlertDialogAction onClick={handleSubmit} className="shad-submit-btn h-12" type="button">
                        Submit
                        <Image
                            src="/assets/icons/loader.svg"
                            alt="loader"
                            width={24}
                            height={24}
                            className = "ml-2 animate-spin"
                        />
                    </AlertDialogAction>

                    <div className="flex w-full justify-center text-light-100">
                        Didn't get a code?
                        <Button type="button" variant="link" className="pl-1 text-brand" onClick={() => {handleResendOtp()}}>
                            Click to resend
                        </Button>
                    </div>
                </div>
                
                
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  )
}

export default OTPModal