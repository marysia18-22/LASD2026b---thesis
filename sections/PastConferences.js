import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'

export const conferences = [
  {
    title: "LASD@SAC'26",
    image: "thessaloniki2026",
    website: "https://y2026.lasd.pl",
    proceedings: "https://dl.acm.org/doi/proceedings/10.1145/3748522#heading19",
    city: "Thessaloniki",
    country: "Greece",
    dates: {
      start: '2026-03-23',
      end: '2026-03-27',
    },
  },
  {
    title: "LASD@ISD'25",
    image: "belgrade2025",
    website: "https://y2025.lasd.pl",
    proceedings: "https://aisel.aisnet.org/isd2014/proceedings2025/agile/",
    city: "Belgrade",
    country: "Serbia",
    dates: {
      start: '2025-09-03',
      end: '2025-09-05',
    },

  },
  {
    title: "LASD@ISD'24",
    image: "sopot2024",
    website: "https://y2024b.lasd.pl",
    proceedings: "https://aisel.aisnet.org/isd2014/proceedings2024/agile/",
    city: "Sopot",
    country: "Poland",
    dates: {
      start: '2024-08-26',
      end: '2024-08-28',
    },
  },
  {
    title: "LASD@SAC'24",
    image: "avila2024",
    website: "https://y2024.lasd.pl",
    proceedings: "https://dl.acm.org/doi/proceedings/10.1145/3605098#heading18",
    city: "Avilla",
    country: "Spain",
    dates: {
      start: '2024-04-08',
      end: '2024-04-12',
    },
  },
  {
    title: "LASD@SAC'23",
    image: "tallinn2023",
    website: "https://y2023.lasd.pl",
    proceedings: "https://dl.acm.org/doi/proceedings/10.1145/3555776#heading21",
    city: "Tallinn",
    country: "Estonia",
    dates: {
      start: '2023-03-27',
      end: '2023-03-31',
    },
  },
  {
    title: "LASD'22",
    image: "virtual",
    website: "https://y2022.lasd.pl",
    proceedings: "https://link.springer.com/book/10.1007/978-3-030-94238-0",
    city: null,
    country: null,
    format: "virtual",
    dates: {
      start: '2022-01-22',
      end: null,
    },
  },
  {
    title: "LASD'21",
    image: "virtual",
    website: "https://y2021.lasd.pl",
    proceedings: "https://link.springer.com/book/10.1007/978-3-030-67084-9",
    city: null,
    country: null,
    format: "virtual",
    dates: {
      start: '2021-01-23',
      end: null,
    },
  },
  {
    title: "LASD@FedCSIS'20",
    image: "virtual",
    website: "https://www.fedcsis.org/2020/lasd",
    proceedings: "https://annals-csis.org/Volume_21/#H4LASD",
    city: null,
    country: null,
    format: "virtual",
    dates: {
      start: '2020-09-06',
      end: '2020-09-09',
    },
  },
  {
    title: "LASD@FedCSIS'19",
    image: "leipzig2019",
    website: "https://www.fedcsis.org/2019/lasd",
    proceedings: "https://annals-csis.org/Volume_18/#H4LASD",
    city: "Leipzig",
    country: "Germany",
    dates: {
      start: '2019-09-01',
      end: '2019-09-04',
    },
  },
  {
    title: "LASD@FedCSIS'18",
    image: "poznan2018",
    website: "https://2018.fedcsis.org/",
    proceedings: "https://annals-csis.org/Volume_15/#H4LASD",
    city: "Poznań",
    country: "Poland",
    dates: {
      start: '2018-09-09',
      end: '2018-09-12',
    },
  },
  {
    title: "LASD@FedCSIS'17",
    image: "prague2017",
    website: "https://www.fedcsis.org/2017/lasd",
    proceedings: "https://annals-csis.org/Volume_11/#H4LASD",
    city: "Prague",
    country: "Czech Republic",
    dates: {
      start: '2017-09-03',
      end: '2017-09-06',
    },
  }
]

const getConferenceSubtitle = (conference) => {
  const date = conference.dates?.start || conference.dates?.end
  const year = date
    ? new Date(`${date}T00:00:00`).getFullYear()
    : null

  if (conference.format === 'virtual') {
    return ['Virtual Event', year].filter(Boolean).join(' ')
  }

  return [conference.city, year]
    .filter(Boolean)
    .join(' ')
}

const PastConferences = ({edition}) => (
  <Container fluid="md" className='history pb-5 px-4 mt-5'>

    <a className='target' id='conferences'/>
    <h2 className="display-4 anchor mb-3">History</h2>    
    <Row className="justify-content-md-center m-1">
      {conferences.map(c => (
      <Col key={c.title} md='auto' className="m-2">
        <Card style={{ width: '14rem' , overflow: 'hidden', border: '1px solid #dee2e6', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }} className="mx-auto">
          {c.image && <Card.Img variant="top" src={edition.pastConferences[c.image]} style={{ height: '110px', objectFit: 'cover', objectPosition: 'center', padding: '6px', paddingBottom: '0px', borderRadius: '4px' }} />}
          <Card.Body>
            <Card.Title>{c.title}</Card.Title>
            <Card.Subtitle className="mb-2 text-muted">{getConferenceSubtitle(c)}</Card.Subtitle>
            <Card.Link href={c.website} className="badge badge-light text-primary">Website</Card.Link>
            <Card.Link href={c.proceedings} className="ml-2 badge badge-light text-primary">Proceedings</Card.Link>
          </Card.Body>
        </Card>
      </Col>
      ))}
    </Row>
  </Container>
)

export default PastConferences
