import { Layout } from '../../components/common/Layout'
import {Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

const ClientList = () => {
  return (
    <Layout>
      <Card>
        <CardHeader>
          <CardTitle>Liste des clients</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Aucun client pour le moment.</p>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default ClientList