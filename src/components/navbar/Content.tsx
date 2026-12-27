import type { ReactNode } from 'react'


type ContentProps = {
  children: ReactNode
}

const Content = ({ children }: ContentProps) => {
  return (
    <div className="min-h-svh pt-16 pb-12 lg:pl-64">
      <div
        className={`mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 `}
      >
        {children}
      </div>
    </div>
  )
}

export default Content
