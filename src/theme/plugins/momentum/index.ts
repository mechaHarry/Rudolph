import { defineThemePlugin } from '../../contract';
import { MomentumButton, MomentumMenuSurface } from './components';
import modes from './tokens';
import '@momentum-design/tokens/dist/css/theme/webex/light-stable.css';
import '@momentum-design/tokens/dist/css/theme/webex/dark-stable.css';
import '@momentum-design/tokens/dist/css/theme/webex/hc-light-stable.css';
import '@momentum-design/tokens/dist/css/theme/webex/hc-dark-stable.css';
import '@momentum-design/tokens/dist/css/typography/complete.css';
import '@momentum-design/tokens/dist/css/motion/complete.css';
import '@momentum-design/tokens/dist/css/elevation/complete.css';
import '@momentum-design/tokens/dist/css/effect/complete.css';
import '@momentum-design/fonts/dist/css/fonts.css';
import './styles.css';

const foundations = ['mds-typography', 'mds-motion', 'mds-elevation', 'mds-effect'];

export default defineThemePlugin({
  contractVersion: 1,
  id: 'webex', // Preserve the existing saved preference and CSS integration key.
  label: 'Cisco Momentum',
  version: '1.0.0',
  implementation: 'tokens-and-react-adapters',
  modes,
  components: { Button: MomentumButton, MenuSurface: MomentumMenuSurface },
  rootClasses: {
    light: [...foundations, 'mds-theme-stable-lightWebex'],
    dark: [...foundations, 'mds-theme-stable-darkWebex'],
  },
  highContrastClasses: {
    light: [...foundations, 'mds-theme-stable-hcLightWebex'],
    dark: [...foundations, 'mds-theme-stable-hcDarkWebex'],
  },
  sources: [
    'https://momentum.design/en/foundations/color/',
    'https://momentum.design/en/foundations/theming/',
    'https://momentum.design/en/guidelines/accessibility/',
    'https://github.com/momentum-design/momentum-design/tree/main/packages/assets/tokens',
  ],
});
