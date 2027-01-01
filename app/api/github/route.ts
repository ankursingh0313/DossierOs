// app/api/github/route.ts
import { NextResponse } from 'next/server'

interface GraphQLRepositoryNode {
  id: string
  name: string
  description: string | null
  stargazerCount: number
  url: string
  primaryLanguage: { name: string } | null
  isPrivate: boolean
}

interface ContributionDay {
  color: string
  contributionCount: number
  date: string
  weekday: number
  opacity: number
}

interface ContributionWeek {
  contributionDays: ContributionDay[]
}

interface ContributionCalendar {
  totalContributions: number
  weeks: ContributionWeek[]
}

function modifyContributionCalendar(calendar: ContributionCalendar) {
  const counts = calendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => day.contributionCount || 0)
  )
  const maxContributionInADay = counts.length > 0 ? Math.max(...counts) : 0

  const modifiedWeeks = calendar.weeks.map((week) => ({
    contributionDays: week.contributionDays.map((day) => ({
      ...day,
      opacity:
        maxContributionInADay > 0
          ? Math.max(0, Math.min(1, day.contributionCount / maxContributionInADay))
          : 0,
    })),
  }))

  return { ...calendar, weeks: modifiedWeeks }
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN
  const username = 'ankursingh0313'

  if (!token) {
    return NextResponse.json(
      { error: 'GitHub token is missing in environment variables' },
      { status: 500 }
    )
  }

  const query = `
    query($username: String!) {
      user(login: $username) {
        name
        login
        avatarUrl
        bio
        url
        publicRepos: repositories(privacy: PUBLIC, first: 1) {
          totalCount
        }
        followers {
          totalCount
        }
        following {
          totalCount
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                color
                contributionCount
                date
                weekday
              }
            }
          }
        }
        repositories(privacy: PUBLIC, orderBy: {field: UPDATED_AT, direction: DESC}, first: 100) {
          nodes {
            id
            name
            description
            stargazerCount
            url
            primaryLanguage {
              name
            }
            isPrivate
          }
        }
      }
    }
  `

  try {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'DossierOS-Portfolio',
      },
      body: JSON.stringify({
        query,
        variables: { username },
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `GitHub API returned HTTP ${response.status}` },
        { status: response.status >= 500 ? 502 : response.status }
      )
    }

    const result = await response.json().catch(() => null)

    if (!result || result.errors) {
      const msg = result?.errors?.[0]?.message || 'Unexpected GitHub API response'
      console.error('GitHub GraphQL Errors:', result?.errors)
      return NextResponse.json({ error: msg }, { status: 502 })
    }

    const apiUser = result.data?.user
    if (!apiUser) {
      return NextResponse.json({ error: 'GitHub user not found' }, { status: 404 })
    }

    const calendar: ContributionCalendar =
      apiUser.contributionsCollection?.contributionCalendar ?? {
        totalContributions: 0,
        weeks: [],
      }
    const recentWeeks = calendar.weeks.slice(-12)
    const modifiedCalendar = modifyContributionCalendar({
      ...calendar,
      weeks: recentWeeks,
    })

    const repoNodes: GraphQLRepositoryNode[] = Array.isArray(apiUser.repositories?.nodes)
      ? apiUser.repositories.nodes
      : []

    return NextResponse.json({
      user: {
        name: apiUser.name || apiUser.login,
        login: apiUser.login,
        avatar_url: apiUser.avatarUrl,
        bio: apiUser.bio,
        html_url: apiUser.url,
        public_repos: apiUser.publicRepos?.totalCount ?? repoNodes.length,
        followers: apiUser.followers?.totalCount ?? 0,
        following: apiUser.following?.totalCount ?? 0,
      },
      contributionCalendar: {
        totalContributions: calendar.totalContributions,
        weeks: modifiedCalendar.weeks,
      },
      repos: repoNodes.map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        stargazers_count: repo.stargazerCount,
        html_url: repo.url,
        language: repo.primaryLanguage?.name || null,
        private: repo.isPrivate,
      })),
      languageUsage: repoNodes.reduce<Record<string, number>>((acc, repo) => {
        const key = repo.primaryLanguage?.name?.trim()
        if (key) {
          acc[key] = (acc[key] ?? 0) + 1
        }
        return acc
      }, {}),
    })
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred'
    console.error('API Route Catch Error:', errorMessage)
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}