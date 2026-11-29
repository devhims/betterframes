import HomeE from './home-e';
import LiquidPage from './liquid/liquid-page';

export default function HomeF({homepage = false, ...props}: React.ComponentProps<typeof HomeE>) {
  return <LiquidPage homepage={homepage} filmCatalog={homepage}><HomeE {...props} glass homepage={homepage}/></LiquidPage>;
}
