// Sidan Skapa konto
import { AccountCard } from '../components/account/AccountCard.tsx'
import { AccountDone } from '../components/account/AccountDone.tsx'
import { AccountHeading } from '../components/account/AccountHeading.tsx'
import { AccountSubmitButton } from '../components/account/AccountSubmitButton.tsx'
import { AccountSwitchText } from '../components/account/AccountSwitchText.tsx'
import { ErrorSummary } from '../components/shared/ErrorSummary.tsx'
import { PasswordField } from '../components/account/PasswordField.tsx'
import { UsernameField } from '../components/account/UsernameField.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useRegisterForm } from '../hooks/account/useRegisterForm.ts'
import {
  accountCreatedTitle,
  bookRoomText,
  haveAccountQuestion,
  loginButtonText,
  passwordHintText,
  registerTitle,
} from '../texts/accountTexts.ts'
import type { PasswordStrength } from '../types/account-form.ts'

type StrengthMeterProps = {
  strength: PasswordStrength
  text: string
  iconPath: string
}

// Styrkemätaren: tre streck och en text. aria-live: skärmläsaren läser upp texten när den ändras
const StrengthMeter = (props: StrengthMeterProps) => {
  return (
    <div className="strength-meter" data-strength={props.strength}>
      <div className="strength-meter__bar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="strength-meter__text" aria-live="polite">
        {props.iconPath && <img src={props.iconPath} alt="" width="16" height="16" />}
        <span>{props.text}</span>
      </p>
    </div>
  )
}

// Visar formuläret, eller rutan Kontot är skapat
export const RegisterPage = () => {
  usePageTitle('Skapa konto')
  const registerForm = useRegisterForm()
  const fieldStatus = registerForm.fieldStatus
  const passwordStrength = registerForm.passwordStrength
  const isNotDone = !registerForm.isDone

  return (
    <AccountCard>
      <ErrorSummary summary={registerForm.summary} />
      <AccountHeading title={registerTitle} />
      {registerForm.isDone && (
        <AccountDone
          title={accountCreatedTitle}
          text={registerForm.welcomeText}
          linkText={bookRoomText}
          linkPath="/book"
          linkClassName="btn account-wide"
        />
      )}
      {isNotDone && (
        <>
          {/* noValidate: våra egna kontroller visar felen, inte webbläsarens */}
          <form className="account-form" method="post" noValidate onSubmit={registerForm.submitForm}>
            <UsernameField
              value={registerForm.username}
              onChange={registerForm.setUsername}
              errorText={fieldStatus.usernameError}
              isInvalid={fieldStatus.isUsernameInvalid}
            />
            <PasswordField
              value={registerForm.password}
              onChange={registerForm.setPassword}
              autoComplete="new-password"
              errorText={fieldStatus.passwordError}
              isInvalid={fieldStatus.isPasswordInvalid}
              passwordVisibility={registerForm.passwordVisibility}
              hintText={passwordHintText}
            >
              <StrengthMeter
                strength={passwordStrength.strength}
                text={passwordStrength.strengthText}
                iconPath={passwordStrength.strengthIcon}
              />
            </PasswordField>
            <AccountSubmitButton text={registerForm.buttonText} isSending={registerForm.isSending} />
          </form>
          <AccountSwitchText question={haveAccountQuestion} linkText={loginButtonText} to="/login" />
        </>
      )}
    </AccountCard>
  )
}
