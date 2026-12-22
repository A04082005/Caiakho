import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bot,
  Calculator,
  Camera,
  FileBarChart2,
  HeartPulse,
  LayoutTemplate,
  MapPin,
  Mic,
  ReceiptText,
  Repeat,
  Scale,
  Sparkles,
  Split,
  Target,
  TrendingUp,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import MagneticButton from '../common/MagneticButton'

export const PERSONAL_FEATURE_GROUPS = [
  {
    id: 'expense-management',
    title: 'Expense Management',
    subtitle: 'Track, plan and stay confident with every rupee.',
    features: [
      {
        id: 'expense-tracking',
        title: 'Expense Tracking',
        description: 'Log income and expenses in seconds with category, date and payment mode.',
        status: 'Ready',
        icon: ReceiptText,
      },
      {
        id: 'budget-templates',
        title: 'Budget Templates',
        description: 'Start fast with student, hostel, family or professional monthly plans.',
        status: 'Ready',
        icon: LayoutTemplate,
      },
      {
        id: 'expense-prediction',
        title: 'Expense Prediction',
        description: 'Forecast upcoming monthly spend using your recurring habits and trends.',
        status: 'Planned',
        icon: TrendingUp,
      },
      {
        id: 'safe-to-spend',
        title: 'Safe-to-Spend Calculator',
        description: 'See exactly what you can spend today without hurting goals or bills.',
        status: 'Ready',
        icon: Calculator,
      },
    ],
  },
  {
    id: 'ai-features',
    title: 'AI-Based Features',
    subtitle: 'Grounded insights powered through a secure backend.',
    features: [
      {
        id: 'ai-financial-assistant',
        title: 'AI Financial Assistant',
        description: 'Ask plain-language questions about your spending patterns and budgets.',
        status: 'Planned',
        icon: Bot,
      },
      {
        id: 'ai-monthly-report',
        title: 'AI Monthly Report',
        description: 'Receive a concise monthly summary highlighting wins and overspends.',
        status: 'Planned',
        icon: FileBarChart2,
      },
      {
        id: 'need-vs-want',
        title: 'Need vs Want Detection',
        description: 'Automatically separate essentials from discretionary purchases.',
        status: 'Planned',
        icon: Scale,
      },
      {
        id: 'financial-health-score',
        title: 'Financial Health Score',
        description: 'Track a clear 0–100 score based on savings, balance and budget adherence.',
        status: 'Ready',
        icon: HeartPulse,
      },
    ],
  },
  {
    id: 'smart-features',
    title: 'Smart Features',
    subtitle: 'Faster capture, smarter habits and local INR context.',
    features: [
      {
        id: 'voice-expense-entry',
        title: 'Voice Expense Entry',
        description: 'Speak an expense out loud and turn it into a structured entry instantly.',
        status: 'Planned',
        icon: Mic,
      },
      {
        id: 'subscription-detection',
        title: 'Subscription Detection',
        description: 'Spot repeating bills and OTT or app charges before renewal dates.',
        status: 'Planned',
        icon: Repeat,
      },
      {
        id: 'goal-based-saving',
        title: 'Goal-Based Saving',
        description: 'Set savings targets in INR and track progress with milestone nudges.',
        status: 'Ready',
        icon: Target,
      },
      {
        id: 'receipt-scanner',
        title: 'Receipt Scanner',
        description: 'Scan bills and receipts to extract merchants, totals and categories.',
        status: 'Planned',
        icon: Camera,
      },
      {
        id: 'regional-cost-analysis',
        title: 'Regional Cost Analysis',
        description: 'Compare your living expenses against typical costs for your city and state.',
        status: 'Planned',
        icon: MapPin,
      },
    ],
  },
]

export const GROUP_FEATURE_GROUPS = [
  {
    id: 'group-expense-management',
    title: 'Group Expense Management',
    subtitle: 'Keep shared budgets, splits and goals transparent for everyone.',
    features: [
      {
        id: 'group-expense-tracking',
        title: 'Group Expense Tracking',
        description: 'Record shared expenses for roommates, trips, hostels or families in one feed.',
        status: 'Ready',
        icon: ReceiptText,
      },
      {
        id: 'group-budget-templates',
        title: 'Group Budget Templates',
        description: 'Apply ready-made budgets for flatmates, hostel rooms, families or events.',
        status: 'Ready',
        icon: LayoutTemplate,
      },
      {
        id: 'expense-split',
        title: 'Expense Split',
        description: 'Split bills equally, by percentage or custom amounts with clear settlements.',
        status: 'Ready',
        icon: Split,
      },
      {
        id: 'group-goal-saving',
        title: 'Group Goal-Based Saving',
        description: 'Pool contributions toward shared trips, deposits or household purchases.',
        status: 'Ready',
        icon: Target,
      },
    ],
  },
  {
    id: 'ai-group-assistance',
    title: 'AI Group Assistance',
    subtitle: 'Shared intelligence to keep group finances fair and predictable.',
    features: [
      {
        id: 'ai-group-assistant',
        title: 'AI Group Financial Assistant',
        description: 'Ask about who paid most, shared trends and fair settlement suggestions.',
        status: 'Planned',
        icon: Bot,
      },
      {
        id: 'group-health-score',
        title: 'Group Financial Health Score',
        description: 'Monitor shared budget discipline and pending settlements as one score.',
        status: 'Ready',
        icon: HeartPulse,
      },
      {
        id: 'ai-group-monthly-report',
        title: 'AI Group Monthly Report',
        description: 'Share a clean monthly breakdown of group spending and contributions.',
        status: 'Planned',
        icon: FileBarChart2,
      },
      {
        id: 'group-expense-prediction',
        title: 'Group Expense Prediction',
        description: 'Estimate next month’s shared bills, groceries and recurring group costs.',
        status: 'Planned',
        icon: TrendingUp,
      },
    ],
  },
  {
    id: 'smart-group-features',
    title: 'Smart Group Features',
    subtitle: 'Automated tools built for shared households and teams.',
    features: [
      {
        id: 'group-voice-entry',
        title: 'Group Voice Expense Entry',
        description: 'Dictate a shared expense and assign who paid and who splits it.',
        status: 'Planned',
        icon: Mic,
      },
      {
        id: 'group-need-vs-want',
        title: 'Group Need vs Want Detection',
        description: 'Separate shared essentials like rent and bills from optional group spends.',
        status: 'Planned',
        icon: Scale,
      },
      {
        id: 'group-subscription-detection',
        title: 'Group Subscription Detection',
        description: 'Track shared Wi-Fi, streaming, utilities and repeating household plans.',
        status: 'Planned',
        icon: Repeat,
      },
      {
        id: 'group-safe-to-spend',
        title: 'Group Safe-to-Spend Calculator',
        description: 'See how much shared pool balance remains safe to spend this month.',
        status: 'Ready',
        icon: Calculator,
      },
      {
        id: 'group-receipt-scanner',
        title: 'Group Receipt Scanner',
        description: 'Scan group grocery or restaurant bills and split line items easily.',
        status: 'Planned',
        icon: Camera,
      },
      {
        id: 'group-regional-cost-analysis',
        title: 'Group Regional Cost Analysis',
        description: 'Benchmark shared household expenses against typical city costs in India.',
        status: 'Planned',
        icon: MapPin,
      },
    ],
  },
]

export default function FeatureHub({
  workspace,
  onWorkspaceChange,
  activeCategory,
  onCategoryChange,
}) {
  const [selectedFeature, setSelectedFeature] = useState(null)
  const isGroup = workspace === 'groups'
  const groups = isGroup ? GROUP_FEATURE_GROUPS : PERSONAL_FEATURE_GROUPS
  const totalFeatures = groups.reduce(
    (sum, group) => sum + group.features.length,
    0
  )

  useEffect(() => {
    setSelectedFeature(null)
  }, [workspace])

  const visibleGroups =
    activeCategory && activeCategory !== 'all'
      ? groups.filter((group) => group.id === activeCategory)
      : groups

  return (
    <section className="dashboard-feature-hub" id="feature-hub" aria-label="Workspace features">
      <div className="feature-hub-header">
        <div>
          <small className="feature-hub-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            UNIFIED {isGroup ? 'GROUP' : 'PERSONAL'} TOOLKIT
          </small>
          <h2>
            {isGroup ? 'Group features' : 'Individual features'}
            <span>{totalFeatures}</span>
          </h2>
          <p>
            Every account includes both Personal and Group spaces. Switch anytime to access your tools.
          </p>
        </div>

        <div className="feature-hub-space-toggle" role="tablist" aria-label="Switch space">
          <button
            type="button"
            role="tab"
            aria-selected={!isGroup}
            className={!isGroup ? 'active' : ''}
            onClick={() => onWorkspaceChange('personal')}
          >
            <UserRound size={15} aria-hidden="true" />
            Personal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isGroup}
            className={isGroup ? 'active' : ''}
            onClick={() => onWorkspaceChange('groups')}
          >
            <Users size={15} aria-hidden="true" />
            Group
          </button>
        </div>
      </div>

      <div className="feature-hub-filters" role="tablist" aria-label="Filter feature category">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          className={activeCategory === 'all' ? 'active' : ''}
          onClick={() => onCategoryChange('all')}
        >
          All tools
        </button>
        {groups.map((group) => (
          <button
            type="button"
            role="tab"
            key={group.id}
            aria-selected={activeCategory === group.id}
            className={activeCategory === group.id ? 'active' : ''}
            onClick={() => onCategoryChange(group.id)}
          >
            {group.title}
          </button>
        ))}
      </div>

      {selectedFeature && (
        <article className="feature-hub-preview" role="status" aria-live="polite">
          <div className="feature-hub-preview-copy">
            <span className={`feature-status-badge ${selectedFeature.status.toLowerCase()}`}>
              {selectedFeature.status === 'Ready' ? 'Ready to configure' : 'Coming next'}
            </span>
            <h3>{selectedFeature.title}</h3>
            <p>{selectedFeature.description}</p>
          </div>
          <MagneticButton
            appearance="custom"
            type="button"
            className="feature-hub-preview-close"
            aria-label="Close feature preview"
            onClick={() => setSelectedFeature(null)}
          >
            <X size={16} />
          </MagneticButton>
        </article>
      )}

      <div className="feature-hub-groups">
        {visibleGroups.map((group) => (
          <div className="feature-group-block" key={group.id} id={group.id}>
            <div className="feature-group-heading">
              <div>
                <h3>{group.title}</h3>
                <p>{group.subtitle}</p>
              </div>
              <span className="feature-group-count">
                {group.features.length} features
              </span>
            </div>

            <div className="feature-group-grid">
              {group.features.map((feature) => {
                const Icon = feature.icon
                const isSelected = selectedFeature?.id === feature.id
                const livesInAssistant = [
                  'ai-financial-assistant',
                  'voice-expense-entry',
                  'receipt-scanner',
                  'ai-group-assistant',
                  'group-voice-entry',
                  'group-receipt-scanner',
                ].includes(feature.id)
                const FeatureCard = livesInAssistant ? 'article' : 'button'

                return (
                  <FeatureCard
                    {...(livesInAssistant ? {} : { type: 'button', onClick: () => setSelectedFeature(feature) })}
                    key={feature.id}
                    className={`feature-item-card${isSelected ? ' selected' : ''}${livesInAssistant ? ' assistant-tool-card' : ''}`}
                  >
                    <div className="feature-item-top">
                      <span className="feature-item-icon">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      {livesInAssistant
                        ? <span className="feature-status-badge assistant-tool-label">In assistant</span>
                        : <span className={`feature-status-badge ${feature.status.toLowerCase()}`}>{feature.status}</span>}
                    </div>
                    <strong>{feature.title}</strong>
                    <small>{feature.description}</small>
                    {!livesInAssistant && <span className="feature-item-action">
                      {feature.status === 'Ready' ? 'Open setup' : 'Preview tool'}
                      <ArrowRight size={13} aria-hidden="true" />
                    </span>}
                  </FeatureCard>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
