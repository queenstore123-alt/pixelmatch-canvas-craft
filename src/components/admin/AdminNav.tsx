import {Link} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {useI18n} from '@/i18n';
export function AdminNav(){const {t}=useI18n();const n=t.commerce.admin.nav;return <nav className="container-page flex flex-wrap gap-2 py-5 border-b"><Button asChild variant="outline"><Link to="/admin">{n.overview}</Link></Button><Button asChild variant="outline"><Link to="/admin-produits">{n.products}</Link></Button><Button asChild variant="outline"><Link to="/admin-commandes">{n.orders}</Link></Button><Button asChild variant="outline"><Link to="/admin-marques">{n.brands}</Link></Button><Button asChild variant="outline"><Link to="/admin-reglages">{n.settings}</Link></Button></nav>;}
