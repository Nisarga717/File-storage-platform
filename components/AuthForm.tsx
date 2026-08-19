"use client"
import * as React from "react"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { email } from "zod/v4"
import { createAccount, signInUser } from "@/lib/actions/user.action";
import OTPModal from "./OTPModal"


type FormType = "sign-in" | "sign-up";

const authFromSchema = (formType:FormType) => {
    return z.object({
        email : z.string().email(),
        fullName : formType === "sign-up" ? z.string().min(2).max(50) : z.string().optional(),
    });
}

const AuthForm = ({ type }: { type: FormType }) => {

    const [isLoading,setIsLoading] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState(" ");
    const [accountId, setAccountId] = useState("");

    const formSchema = authFromSchema(type);

    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
      defaultValues: {
      fullName:"",
      email:"",
    },
  })

    const onSubmit = async (values : z.infer<typeof formSchema>) => {
        setIsLoading(true);
        
        try {
          const user = 
            type === "sign-up"
            ? await createAccount( {fullName : values.fullName || "" ,email: values.email,} )
            : await signInUser({email: values.email});

          setAccountId(user.accountId);
        } catch {
          setErrorMessage("failed to create account . Please try again");
        } finally {
          setIsLoading(false)
        }
    }


    return (
    <>
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle className="form-title">{type === "sign-in" ? "Sign In" : "Sign Up"}</CardTitle>
        <CardDescription className="form-description">
          {type === "sign-in" ? "Sign in to your account" : "Create an account"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="auth-form" onSubmit={form.handleSubmit(onSubmit)}>
            
          <FieldGroup>

            {type === "sign-up" && <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="fullName">
                    Full Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="fullName"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your Full Name"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />}
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">
                    Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your Email"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            {/* <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-rhf-demo-description">
                    Description
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="form-rhf-demo-description"
                      placeholder="I'm having an issue with the login button on mobile."
                      rows={6}
                      className="min-h-24 resize-none"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align="block-end">
                      <InputGroupText className="tabular-nums">
                        {field.value.length}/100 characters
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    Include steps to reproduce, expected behavior, and what
                    actually happened.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            /> */}
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="vertical">
          {/* <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button> */}
          <Button type="submit" className="form-submit-button" form="auth-form">
            {type==="sign-in" ? "sign-In" : "Sign-Up"}

            {isLoading && (
                <Image src="/assets/icons/loader.svg" alt="loader" width={24} height={24} className="ml-2 animate-spin"/>
            )}
          </Button>
          {
            errorMessage && <p className="error-message">{errorMessage}</p>
          }

          <div className="body-2 flex justify-center">
            <p className="text-light-100">
                {type === "sign-in" ? "Don't have an account?" : "Already have an account?"}
            </p>
            <Link href={type === "sign-in" ? "/sign-up" : "/sign-in"} className="ml-1 font-medium text-brand">
                {""}
                {type === "sign-in" ? "Sign Up" : "Sign In"}
            </Link>
          </div>
        </Field>
      </CardFooter>
    </Card>

    {accountId && (<OTPModal email={form.getValues("email")}accountId={accountId} />)} 
    </>
  );
}

export default AuthForm;