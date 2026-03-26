import { Card, CardContent } from '@/components/ui/card'

const TEAM_MEMBERS = [
  { role: 'Backend', name: 'Казаков Владислав', position: 'Студент ПИН-33' },
  { role: 'Фронтенд', name: 'Феодотова Марина', position: 'Студентка ПИН-33' },
  { role: 'Backend', name: 'Балыбин Антон', position: 'Студент ПИН-33' },
]

export function AboutPage() {
  return (
    <div>
      <div className="hero-spotlight">
        <h1 className="hero-spotlight__title">О нас</h1>
        <p className="hero-spotlight__text">Информация о компании ВАМ</p>
      </div>
      <section className="mt-8 flex flex-col sm:flex-row gap-6 max-w-[800px] mx-auto justify-center items-center sm:items-stretch flex-wrap">
        {TEAM_MEMBERS.map((member) => (
          <Card
            key={member.name}
            className="w-[200px] min-h-[180px] flex flex-col justify-center transition-all hover:shadow-lg hover:-translate-y-1 hover:border-primary"
          >
            <CardContent className="text-center py-6">
              <span className="text-sm font-semibold text-primary">{member.role}</span>
              <h3 className="font-semibold mt-2">{member.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{member.position}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  )
}
