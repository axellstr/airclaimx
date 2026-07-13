import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
  	extend: {
  		colors: {
  			brand: {
  				DEFAULT: 'var(--brand)',
  				dark: 'var(--brand-dark)',
  				light: 'var(--brand-light)',
  				foreground: 'var(--brand-foreground)',
  			},
			surface: {
				base: 'var(--surface-base)',
				card: 'var(--surface-card)',
				elevated: 'var(--surface-elevated)',
				border: 'var(--surface-border)'
			},
			content: {
				primary: 'var(--content-primary)',
				secondary: 'var(--content-secondary)',
				muted: 'var(--content-muted)'
			},
  			status: {
  				pending: '#f6ad55',
  				flying: '#63b3ed',
  				processing: '#d6bcfa',
  				done: '#68d391',
  				denied: '#fc8181'
  			},
  			severity: {
  				high: '#fc8181',
  				medium: '#f6ad55',
  				low: '#68d391'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			sans: [
  				'var(--font-inter)',
  				'system-ui',
  				'sans-serif'
  			],
  			mono: [
  				'var(--font-jetbrains-mono)',
  				'monospace'
  			]
  		},
  		borderRadius: {
  			card: '10px'
  		}
  	}
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
