// Sidan Logga in
import { AccountCard } from '../components/account/AccountCard.tsx'
import { AccountDone } from '../components/account/AccountDone.tsx'
import { AccountHeading } from '../components/account/AccountHeading.tsx'
import { AccountSubmitButton } from '../components/account/AccountSubmitButton.tsx'
import { AccountSwitchText } from '../components/account/AccountSwitchText.tsx'
import { ErrorSummary } from '../components/shared/ErrorSummary.tsx'
import { PasswordField } from '../components/account/PasswordField.tsx'
import { UsernameField } from '../components/account/UsernameField.tsx'
import { useLoginForm } from '../hooks/account/useLoginForm.ts'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { loggedInTitle, loginLead, loginTitle, noAccountQuestion, registerButtonText } from '../texts/accountTexts.ts'

// Visar formuläret, eller rutan Du är inloggad
export const LoginPage = () => {
  usePageTitle('Logga in')
  const loginForm = useLoginForm()
  const fieldStatus = loginForm.fieldStatus
  const isNotDone = !loginForm.isDone

  return (
    <AccountCard>
      <ErrorSummary summary={loginForm.summary} />
      <AccountHeading title={loginTitle} lead={loginLead} />
      {loginForm.isDone && (
        <AccountDone
          title={loggedInTitle}
          text={loginForm.doneText}
          linkText={loginForm.doneLinkText}
          linkPath={loginForm.returnPath}
          linkClassName="btn btn--secondary account-wide"
        />
      )}
      {isNotDone && (
        <>
          {/* noValidate: våra egna kontroller visar felen, inte webbläsarens */}
          <form className="account-form" method="post" noValidate onSubmit={loginForm.submitForm}>
            <UsernameField
              value={loginForm.username}
              onChange={loginForm.setUsername}
              errorText={fieldStatus.usernameError}
              isInvalid={fieldStatus.isUsernameInvalid}
            />
            <PasswordField
              value={loginForm.password}
              onChange={loginForm.setPassword}
              autoComplete="current-password"
              errorText={fieldStatus.passwordError}
              isInvalid={fieldStatus.isPasswordInvalid}
              passwordVisibility={loginForm.passwordVisibility}
            />
            <AccountSubmitButton
              text={loginForm.buttonText}
              isSending={loginForm.isSending}
              isBlocked={loginForm.isBlocked}
            />
          </form>
          <AccountSwitchText question={noAccountQuestion} linkText={registerButtonText} to="/register" />
        </>
      )}
    </AccountCard>
  )
}
