
import { useState } from 'react'
import { Check, ChevronDown, UserRound, Users } from 'lucide-react'
import MagneticButton from '../common/MagneticButton'

export default function WorkspaceSwitcher({
  mode = 'individual',
  onChange,
}) {
  const [open, setOpen] = useState(false)

  const workspaces = [
    {
      id: 'personal',
      title: 'Personal Space',
      description: 'Your private finances',
      icon: UserRound,
    },
    {
      id: 'groups',
      title: 'Group Space',
      description: 'Shared expenses and splits',
      icon: Users,
    },
  ]

  const current =
    workspaces.find((item) => item.id === mode) ||
    workspaces[0]

  const Icon = current.icon

  return (
    <div className="workspace-switcher">
      <MagneticButton
        appearance="custom"
        type="button"
        className="workspace-switcher-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="workspace-menu"
        onClick={() => setOpen(!open)}
      >
        <span className="workspace-switcher-label">
          <span className="workspace-switcher-heading">
            <span className="workspace-switcher-icon">
              <Icon size={15} />
            </span>
            <small>WORKSPACE</small>
          </span>
          <strong>{current.title}</strong>
        </span>

        <ChevronDown size={17} />
      </MagneticButton>

      {open && (
        <div
          className="workspace-switcher-menu"
          id="workspace-menu"
          role="group"
          aria-label="Choose a workspace"
        >
          <div className="workspace-switcher-menu-heading">
            <strong>Choose a workspace</strong>
            <small>Switch between personal and shared finances.</small>
          </div>

          {workspaces.map((workspace) => {
            const WorkspaceIcon = workspace.icon
            const isSelected = mode === workspace.id

            return (
              <MagneticButton
                appearance="custom"
                type="button"
                key={workspace.id}
                className={`workspace-switcher-option${isSelected ? ' active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => {
                  onChange(workspace.id)
                  setOpen(false)
                }}
              >
                <span className="workspace-switcher-option-icon">
                  <WorkspaceIcon size={19} />
                </span>

                <span className="workspace-switcher-option-copy">
                  <strong>{workspace.title}</strong>
                  <small>{workspace.description}</small>
                </span>
                {isSelected && (
                  <Check
                    className="workspace-switcher-option-check"
                    size={18}
                    aria-hidden="true"
                  />
                )}
              </MagneticButton>
            )
          })}
        </div>
      )}
    </div>
  )
}
