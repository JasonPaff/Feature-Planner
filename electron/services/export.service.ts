import { writeFile } from 'fs/promises'
import type { Database } from 'better-sqlite3'
import { FeaturePlanService } from './feature-plan.service'

export class ExportService {
  private featurePlanService: FeaturePlanService

  constructor(db: Database) {
    this.featurePlanService = new FeaturePlanService(db)
  }

  /**
   * Export a feature plan to markdown format
   */
  async exportToMarkdown(planId: string, outputPath: string): Promise<void> {
    // Get plan details
    const plan = await this.featurePlanService.getPlan(planId)
    if (!plan) {
      throw new Error(`Plan not found: ${planId}`)
    }

    // Get discovered files
    const discoveredFiles = await this.featurePlanService.getDiscoveredFiles(planId)

    // Get implementation steps
    const steps = await this.featurePlanService.getImplementationSteps(planId)

    // Generate markdown content
    const markdown = this.generateMarkdown(plan, discoveredFiles, steps)

    // Write to file
    await writeFile(outputPath, markdown, 'utf-8')
  }

  /**
   * Export a feature plan to JSON format
   */
  async exportToJson(planId: string, outputPath: string): Promise<void> {
    // Get plan details
    const plan = await this.featurePlanService.getPlan(planId)
    if (!plan) {
      throw new Error(`Plan not found: ${planId}`)
    }

    // Get discovered files
    const discoveredFiles = await this.featurePlanService.getDiscoveredFiles(planId)

    // Get implementation steps
    const steps = await this.featurePlanService.getImplementationSteps(planId)

    // Create JSON structure
    const json = {
      plan,
      discoveredFiles,
      implementationSteps: steps,
      exportedAt: new Date().toISOString(),
    }

    // Write to file
    await writeFile(outputPath, JSON.stringify(json, null, 2), 'utf-8')
  }

  /**
   * Export a feature plan to plain text format
   */
  async exportToText(planId: string, outputPath: string): Promise<void> {
    // Get plan details
    const plan = await this.featurePlanService.getPlan(planId)
    if (!plan) {
      throw new Error(`Plan not found: ${planId}`)
    }

    // Get discovered files
    const discoveredFiles = await this.featurePlanService.getDiscoveredFiles(planId)

    // Get implementation steps
    const steps = await this.featurePlanService.getImplementationSteps(planId)

    // Generate plain text content
    const text = this.generatePlainText(plan, discoveredFiles, steps)

    // Write to file
    await writeFile(outputPath, text, 'utf-8')
  }

  /**
   * Generate markdown content from plan data
   */
  private generateMarkdown(plan: any, discoveredFiles: any[], steps: any[]): string {
    let md = `# ${plan.name}\n\n`

    // Add description if present
    if (plan.description) {
      md += `${plan.description}\n\n`
    }

    md += `**Created:** ${new Date(plan.createdAt).toLocaleString()}\n`
    md += `**Last Updated:** ${new Date(plan.updatedAt).toLocaleString()}\n\n`

    md += `---\n\n`

    // Original Request
    md += `## Original Feature Request\n\n`
    md += `${plan.originalRequest}\n\n`

    // Refined Request
    if (plan.refinedRequest) {
      md += `## Refined Feature Request\n\n`
      md += `${plan.refinedRequest}\n\n`
    }

    // Discovered Files
    if (discoveredFiles.length > 0) {
      md += `## Discovered Files (${discoveredFiles.length})\n\n`

      const filesByPriority = {
        critical: discoveredFiles.filter((f) => f.priority === 'critical'),
        high: discoveredFiles.filter((f) => f.priority === 'high'),
        medium: discoveredFiles.filter((f) => f.priority === 'medium'),
        low: discoveredFiles.filter((f) => f.priority === 'low'),
      }

      for (const [priority, files] of Object.entries(filesByPriority)) {
        if (files.length > 0) {
          md += `### ${priority.charAt(0).toUpperCase() + priority.slice(1)} Priority\n\n`
          for (const file of files) {
            md += `- **${file.filePath}**\n`
            if (file.role) md += `  - Role: ${file.role}\n`
            if (file.relevance) md += `  - Relevance: ${file.relevance}\n`
            md += `\n`
          }
        }
      }
    }

    // Implementation Steps
    if (steps.length > 0) {
      md += `## Implementation Plan (${steps.length} steps)\n\n`

      for (const step of steps) {
        md += `### Step ${step.order}: ${step.title}\n\n`
        md += `${step.description}\n\n`

        // Metadata
        const metadata = []
        if (step.complexity) metadata.push(`**Complexity:** ${step.complexity}`)
        if (step.confidence) metadata.push(`**Confidence:** ${step.confidence}`)
        if (step.estimatedTime) metadata.push(`**Estimated Time:** ${step.estimatedTime}`)
        if (metadata.length > 0) {
          md += metadata.join(' | ') + '\n\n'
        }

        // Detailed Instructions
        if (step.detailedInstructions) {
          md += `**Detailed Instructions:**\n\n${step.detailedInstructions}\n\n`
        }

        // Affected Files
        if (step.affectedFiles) {
          const files = JSON.parse(step.affectedFiles)
          if (files.length > 0) {
            md += `**Affected Files:**\n\n`
            for (const file of files) {
              md += `- \`${file.path}\` (${file.action})\n`
              if (file.changes) md += `  - ${file.changes}\n`
            }
            md += `\n`
          }
        }

        // Success Criteria
        if (step.successCriteria) {
          const criteria = JSON.parse(step.successCriteria)
          if (criteria.length > 0) {
            md += `**Success Criteria:**\n\n`
            for (const criterion of criteria) {
              md += `- ${criterion}\n`
            }
            md += `\n`
          }
        }

        // Quality Gates
        if (step.qualityGates) {
          const gates = JSON.parse(step.qualityGates)
          if (gates.length > 0) {
            md += `**Quality Gates:**\n\n`
            for (const gate of gates) {
              md += `- ${gate}\n`
            }
            md += `\n`
          }
        }

        // Dependencies
        if (step.dependencies) {
          const deps = JSON.parse(step.dependencies)
          if (deps.length > 0) {
            md += `**Dependencies:** Steps ${deps.join(', ')}\n\n`
          }
        }

        md += `---\n\n`
      }
    }

    md += `\n*Exported from Feature Planning Assistant on ${new Date().toLocaleString()}*\n`

    return md
  }

  /**
   * Generate plain text content from plan data
   */
  private generatePlainText(plan: any, discoveredFiles: any[], steps: any[]): string {
    let text = `${plan.name}\n`
    text += `${'='.repeat(plan.name.length)}\n\n`

    if (plan.description) {
      text += `${plan.description}\n\n`
    }

    text += `Created: ${new Date(plan.createdAt).toLocaleString()}\n`
    text += `Last Updated: ${new Date(plan.updatedAt).toLocaleString()}\n\n`

    text += `${'-'.repeat(80)}\n\n`

    // Original Request
    text += `ORIGINAL FEATURE REQUEST\n\n`
    text += `${plan.originalRequest}\n\n`

    // Refined Request
    if (plan.refinedRequest) {
      text += `REFINED FEATURE REQUEST\n\n`
      text += `${plan.refinedRequest}\n\n`
    }

    // Discovered Files
    if (discoveredFiles.length > 0) {
      text += `DISCOVERED FILES (${discoveredFiles.length})\n\n`
      for (const file of discoveredFiles) {
        text += `[${file.priority.toUpperCase()}] ${file.filePath}\n`
        if (file.role) text += `  Role: ${file.role}\n`
        if (file.relevance) text += `  Relevance: ${file.relevance}\n`
        text += `\n`
      }
    }

    // Implementation Steps
    if (steps.length > 0) {
      text += `IMPLEMENTATION PLAN (${steps.length} steps)\n\n`

      for (const step of steps) {
        text += `Step ${step.order}: ${step.title}\n`
        text += `${'-'.repeat(80)}\n`
        text += `${step.description}\n\n`

        if (step.complexity || step.confidence || step.estimatedTime) {
          text += `Complexity: ${step.complexity || 'N/A'} | `
          text += `Confidence: ${step.confidence || 'N/A'} | `
          text += `Time: ${step.estimatedTime || 'N/A'}\n\n`
        }

        if (step.affectedFiles) {
          const files = JSON.parse(step.affectedFiles)
          if (files.length > 0) {
            text += `Affected Files:\n`
            for (const file of files) {
              text += `  - ${file.path} (${file.action})\n`
            }
            text += `\n`
          }
        }

        text += `\n`
      }
    }

    text += `\nExported from Feature Planning Assistant on ${new Date().toLocaleString()}\n`

    return text
  }
}
