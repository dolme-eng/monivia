import { zodResolver } from '@hookform/resolvers/zod';

/**
 * Adapter Zod → React Hook Form.
 *
 * Réexporte le resolver officiel depuis son chemin CJS public. Ce petit module
 * isole la dépendance et simplifie la résolution sous Turbopack et Webpack.
 */
export { zodResolver };
