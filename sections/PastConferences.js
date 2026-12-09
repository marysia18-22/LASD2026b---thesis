import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'

const PastConferences = ({ pastEditions }) => (
  <Container fluid="md" className='history pb-5 px-4 mt-5'>

    <a className='target' id='conferences'/>
    <h2 className="display-4 anchor mb-3">History</h2>    
    <Row className="justify-content-md-center m-1">
      {pastEditions.map(c => (
      <Col key={`${c.series}-${c.host}-${c.year}-${c.location}`} md='auto' className="m-2">
        <Card style={{ width: '14rem' , overflow: 'hidden', border: '1px solid #dee2e6', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }} className="mx-auto">
          {c.image && <Card.Img variant="top" src={c.image} style={{ height: '110px', objectFit: 'cover', objectPosition: 'center', padding: '6px', paddingBottom: '0px', borderRadius: '4px' }} />}
          <Card.Body>
            <Card.Title>{c.series}{c.host ? `@${c.host}` : ''}'{String(c.year).slice(-2)}</Card.Title>
            <Card.Subtitle className="mb-2 text-muted">{c.location} {c.year}</Card.Subtitle>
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
