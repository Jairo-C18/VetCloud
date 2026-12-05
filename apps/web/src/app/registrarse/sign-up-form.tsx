"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { signUp, type SignUpState } from "./actions";
import { formatCardExpiry, formatCardNumber, isValidTestPayment } from "./payment-utils";

const initialState: SignUpState = { status: "idle" };
const plans = {
  free: { name: "Free", price: 0 },
  basic: { name: "Basic", price: 29 },
  pro: { name: "Pro", price: 69 },
} as const;

export function SignUpForm({ selectedPlan }: { selectedPlan: keyof typeof plans }) {
  const [state, action, pending] = useActionState(signUp, initialState);
  const [step, setStep] = useState<"details" | "payment">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [processing, setProcessing] = useState(false);
  const activationForm = useRef<HTMLFormElement>(null);
  const plan = plans[selectedPlan];
  const isPaidPlan = selectedPlan !== "free";
  const busy = processing || pending;

  useEffect(() => {
    if (state.status === "error") setProcessing(false);
  }, [state]);

  function continueToPayment(event: FormEvent<HTMLFormElement>) {
    if (!isPaidPlan) return;
    event.preventDefault();
    setPaymentError("");
    setStep("payment");
  }

  function submitPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentError("");

    if (!isValidTestPayment(cardNumber, expiry, cvc)) {
      setPaymentError("No se pudo autorizar la tarjeta. Usa la tarjeta indicada y verifica su vencimiento y CVC.");
      return;
    }

    if (!activationForm.current) {
      setPaymentError("No se pudo preparar la activación. Vuelve a intentarlo.");
      return;
    }

    setProcessing(true);
    setCardNumber("");
    setCvc("");
    window.setTimeout(() => activationForm.current?.requestSubmit(), 700);
  }

  return <div className={`signup-flow${step === "payment" ? " signup-flow-payment" : ""}`}>
    <div className="signup-steps" aria-label="Pasos para crear una cuenta">
      <span className="signup-step is-complete"><b>1</b> Datos de la clínica</span>
      <span className={`signup-step${step === "payment" ? " is-current" : ""}`}><b>2</b> Pago</span>
    </div>

    {step === "details" ? <>
      <form className="sign-in-form" action={isPaidPlan ? undefined : action} onSubmit={continueToPayment}>
        <input type="hidden" name="plan" value={selectedPlan} />
        <label>Nombre de la clínica o administrador
          <input name="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Clínica VetCloud" />
        </label>
        <label>Correo electrónico
          <input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="admin@veterinaria.com" />
        </label>
        <label>Contraseña
          <input name="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required placeholder="Mínimo 8 caracteres" />
        </label>
        {state.status === "error" && <p className="form-message error" role="alert">{state.message}</p>}
        <button type="submit" disabled={pending}>
          {pending ? "Creando…" : isPaidPlan ? "Continuar al pago" : "Crear cuenta gratuita"}
        </button>
      </form>
    </> : <>
      <div className="signup-checkout-grid">
        <aside className="signup-order-summary">
          <p className="eyebrow">RESUMEN DEL PEDIDO</p>
          <h2>Plan {plan.name}</h2>
          <p>Suscripción mensual para tu clínica.</p>
          <div className="signup-order-line"><span>Plan {plan.name}</span><strong>S/ {plan.price.toFixed(2)}</strong></div>
          <div className="signup-order-total"><span>Total a pagar hoy</span><strong>S/ {plan.price.toFixed(2)}</strong></div>
          <small>Renovación mensual: S/ {plan.price.toFixed(2)}</small>
        </aside>

        <form className="sign-in-form signup-payment-form" onSubmit={submitPayment}>
          <div>
            <p className="eyebrow">PAGO CON TARJETA</p>
            <h2>Datos de pago</h2>
          </div>
          <label>Nombre en la tarjeta
            <input name="cardholder" autoComplete="off" value={cardholder} onChange={(event) => setCardholder(event.target.value)} required minLength={2} placeholder="Como aparece en la tarjeta" />
          </label>
          <label>Número de tarjeta
            <input name="cardNumber" inputMode="numeric" autoComplete="off" value={cardNumber} onChange={(event) => setCardNumber(formatCardNumber(event.target.value))} required maxLength={19} placeholder="4242 4242 4242 4242" />
          </label>
          <div className="signup-card-fields">
            <label>Vencimiento
              <input name="expiry" inputMode="numeric" autoComplete="off" value={expiry} onChange={(event) => setExpiry(formatCardExpiry(event.target.value))} required pattern="(0[1-9]|1[0-2])/[0-9]{2}" placeholder="MM/AA" />
            </label>
            <label>CVC
              <input name="cvc" inputMode="numeric" autoComplete="off" value={cvc} onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 3))} required pattern="[0-9]{3}" placeholder="123" />
            </label>
          </div>
          <p className="signup-payment-notice">
            No se realizará ningún cargo real. Ingresa la tarjeta <strong>4242 4242 4242 4242</strong>, una fecha futura y cualquier CVC de 3 dígitos. Los datos de tarjeta no se envían ni se guardan.
          </p>
          {paymentError && <p className="form-message error" role="alert">{paymentError}</p>}
          {state.status === "error" && <p className="form-message error" role="alert">{state.message}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Procesando pago…" : `Pagar S/ ${plan.price.toFixed(2)} y activar`}
          </button>
          <button className="signup-back-button" type="button" disabled={busy} onClick={() => setStep("details")}>Volver a los datos</button>
        </form>
      </div>
      <form ref={activationForm} action={action} hidden>
        <input type="hidden" name="name" value={name} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="password" value={password} />
        <input type="hidden" name="plan" value={selectedPlan} />
        <input type="hidden" name="paymentConfirmed" value="true" />
      </form>
    </>}
  </div>;
}
