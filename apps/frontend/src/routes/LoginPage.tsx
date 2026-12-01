import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginInputSchema, type LoginInput } from "@fad-console/validation-schemas";
import { Fingerprint, ScanFace, ShieldCheck, Workflow } from "lucide-react";
import { useAuth } from "../lib/auth-context";
import { useBrandTexts } from "../lib/use-brand-texts";
import { useBootstrapStatus } from "../features/auth/useBootstrapStatus";
import { BrandLockup } from "../components/layout/BrandLockup";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { FullPageSpinner } from "../components/layout/FullPageSpinner";

export function LoginPage() {
  const texts = useBrandTexts(true);
  useEffect(() => {
    document.title = texts.consoleName;
  }, [texts.consoleName]);

  const { user, login, loginError, isLoggingIn } = useAuth();
  const bootstrap = useBootstrapStatus();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginInputSchema) });

  if (bootstrap.isLoading) return <FullPageSpinner />;
  if (bootstrap.data?.needsBootstrap) return <Navigate to="/setup" replace />;
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="brand-login">
      <section className="brand-login-story">
        <BrandLockup />
        <div className="brand-login-copy">
          <p className="brand-eyebrow">{texts.consoleName}</p>
          <h1>{texts.headline}</h1>
          <p>{texts.description}</p>
          <div className="brand-capabilities">
            <span>
              <ScanFace aria-hidden="true" /> {texts.featureIdentity}
            </span>
            <span>
              <Workflow aria-hidden="true" /> {texts.featureFlows}
            </span>
            <span>
              <ShieldCheck aria-hidden="true" /> {texts.featureTrace}
            </span>
          </div>
        </div>
        <p className="brand-login-signature">{texts.signature}</p>
      </section>
      <section className="brand-login-form" aria-label="Acceso a la consola">
        <Card className="w-full max-w-md border-0 bg-transparent shadow-none">
          <CardHeader className="gap-3 pb-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Fingerprint className="h-6 w-6 text-primary" />
            </span>
            <CardTitle className="text-3xl">{texts.welcome}</CardTitle>
            <CardDescription>{texts.loginDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={handleSubmit(async (values) => {
                try {
                  await login(values.email, values.password);
                } catch {
                  // el error se refleja mediante loginError
                }
              })}
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input id="email" type="email" autoComplete="username" {...register("email")} />
                {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Contraseña</Label>
                  <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
                {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
              </div>
              {loginError ? <p className="text-sm text-destructive">{loginError}</p> : null}
              <Button type="submit" className="w-full" disabled={isLoggingIn}>
                {isLoggingIn ? "Ingresando…" : "Ingresar"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-sm text-muted-foreground">{texts.footer}</p>
      </section>
    </div>
  );
}
