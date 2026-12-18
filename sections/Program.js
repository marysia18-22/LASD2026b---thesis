import React from 'react';
import Container from 'react-bootstrap/Container';
import Table from 'react-bootstrap/Table';


/*
const Program = () => (
    <Container className="bg-white section p-4 my-5 rounded">
      <a className='target' id='program'/>
      <h2 className='display-4 anchor mb-3'>Program</h2>
      <p>
        TBA...
      </p>
    </Container>
)
*/


const Program = () => (
    <Container className="bg-white section p-4 my-5 rounded shadow-sm">
        <a className='target' id='program' />
        <h2 className='display-4 anchor mb-4'>Program</h2>

        <Table responsive hover bordered className="mt-4 align-middle">
            <tbody>
                {/* --- Session 3D --- */}
                <tr className='table-primary border-primary'>
                    <th className="text-nowrap text-center py-3" style={{ width: '15%' }}>Wed., September 2</th>
                    <th className="py-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <span>Session 3D &middot; Room: <strong>302</strong></span>
                            <span>Chair: <strong>Tanja Elina Havstorm</strong></span>
                        </div>
                    </th>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>10:30 - 10:50</td>
                    <td>
                        <div className="fw-bold">Agile Mindset Impact on Artificial Intelligence adoption in software development</div>
                        <div className="text-muted small fst-italic">Maciej Kucharski, Jari Jussila and Wioleta Kucharska</div>
                        <span className='badge bg-warning text-dark mt-1'>🏆 ISD'26 Best Paper Award</span>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>10:50 - 11:10</td>
                    <td>
                        <div className="fw-bold">Does Scaling Agile Undermine Psychological Safety? A Two-Wave Study of a SAFe Transformation</div>
                        <div className="text-muted small fst-italic">Tomas Gustavsson and John Johansson</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>11:10 - 11:30</td>
                    <td>
                        <div className="fw-bold">Quality Requirements in Large-Scale Agile Development- A Case Study on the implementation of Web Accessibility</div>
                        <div className="text-muted small fst-italic">Nima Hakimi, Babak A. Farshchian and Parastoo Mohagheghi</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>11:30 - 11:45</td>
                    <td>
                        <div className="fw-bold">What happened to the Spotify Model?</div>
                        <div className="text-muted small fst-italic">Francisco Gracia Ahufinger, Javier Gutierrez and Julián Alberto García García</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>11:45 - 12:00</td>
                    <td>
                        <div className="fw-bold">Transforming the role of the project manager in IT project implementation</div>
                        <div className="text-muted small fst-italic">Anna Sołtysik-Piorunkiewicz, Witold Chmielarz and Piotr Szulc</div>
                    </td>
                </tr>

                {/* --- Separator --- */}
                <tr style={{ height: '20px', border: 'none' }}>
                    <td colSpan={2} className="bg-light border-0"></td>
                </tr>

                {/* --- Session 5D --- */}
                <tr className='table-primary border-primary'>
                    <th className="text-nowrap text-center py-3">Wed., September 2</th>
                    <th className="py-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <span>Session 5D &middot; Room: <strong>302</strong></span>
                            <span>Chairs: <strong>Eva-Maria Schön and Francisco Gracia Ahufinger</strong></span>
                        </div>
                    </th>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>15:30 - 15:50</td>
                    <td>
                        <div className="fw-bold">Agile Methods for Safety-Critical Systems: Managing Evolving Requirements in Autonomous Vehicle Perception Systems Development</div>
                        <div className="text-muted small fst-italic">Hina Saeeda and Soniya Abraham</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>15:50 - 16:10</td>
                    <td>
                        <div className="fw-bold">Governing Through Interpretation: AI-Augmented Sensemaking in Agile Delivery Teams</div>
                        <div className="text-muted small fst-italic">Joseph Puthenpurackal Chakko</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>16:10 - 16:30</td>
                    <td>
                        <div className="fw-bold">How the Rules Shape the Success of Agile in Public Organizations</div>
                        <div className="text-muted small fst-italic">Tanja Elina Havstorm, Denis Cesko, Mursel Mohammad Naim and Fatima Touray</div>
                        <span className='badge bg-warning text-dark mt-1'>🏅 ISD'26 Runner-up Award</span>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>16:30 - 16:45</td>
                    <td>
                        <div className="fw-bold">Towards LLM-Based Conceptual Modeling from User Stories and Behavior-Driven Development Scenarios in Agile Requirements Engineering</div>
                        <div className="text-muted small fst-italic">Jorick van Bon, Stephan Poelmans and Yves Wautelet</div>
                    </td>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary'>16:45 - 17:00</td>
                    <td>
                        <div className="fw-bold">Adoption of Scrum Methodology Within a Software Development Team in a Non-Technology Organization</div>
                        <div className="text-muted small fst-italic">Krzysztof Hankiewicz and Piotr Hankiewicz</div>
                    </td>
                </tr>

                {/* --- Separator --- */}
                <tr style={{ height: '20px', border: 'none' }}>
                    <td colSpan={2} className="bg-light border-0"></td>
                </tr>

                {/* --- Session 6: Poster Exhibit --- */}
                <tr className='table-primary border-primary'>
                    <th className="text-nowrap text-center py-3">Wed., September 2</th>
                    <th className="py-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <span>Session 6: Poster Exhibit &middot; Room: <strong>Foyer</strong></span>
                            <span>Chairs: <strong>Francisco Gracia Ahufinger and Yahya Sa'd</strong></span>
                        </div>
                    </th>
                </tr>

                <tr>
                    <td className='text-nowrap fw-bold text-center text-secondary' rowSpan={4}>17:00 - 18:00</td>
                    <td>
                        <div className="fw-bold">Monolith vs. Microservices: A Preliminary Performance Analysis Across Java, .NET, and Python</div>
                        <div className="text-muted small fst-italic">Rafał Jankowski, Aleksandra Boruczkowska, Bartosz Bartczak and Jakub Pilarski</div>
                    </td>
                </tr>

                <tr>
                    <td>
                        <div className="fw-bold">Defining Metrics for Agile Development of Big Data Analytics Systems</div>
                        <div className="text-muted small fst-italic">Jacek Maślankowski</div>
                    </td>
                </tr>

                <tr>
                    <td>
                        <div className="fw-bold">Human Users vs. LLMs: An Empirical Study of Requirements Elicitation for Creativity Enhancement App</div>
                        <div className="text-muted small fst-italic">Kamila Łuczak, Urszula Domagała, Katarzyna Renik and Anna Nowacka</div>
                    </td>
                </tr>

                <tr>
                    <td>
                        <div className="fw-bold">From Generative Co-Design to Agentic Co-Delivery: A Conceptual Framework for Managing AI Process Debt in Scrum</div>
                        <div className="text-muted small fst-italic">Slawomir Ostrowski</div>
                    </td>
                </tr>

            </tbody>
        </Table>
    </Container>
)

export default Program;


//    <Row className="justify-content-center my-5">
//      <Col xs lg="1">
//      </Col>
//
//      <Col xs lg="2">
//        <Image fluid src='/LNBIP_LASD22.jpg' alt='LNBIP_LASD22'/>
//      </Col>
//      <Col>
//  <h4>Lean and Agile Software Development</h4>
//  <h5>6th International Conference, LASD 2022, Virtual Event, January 22, 2022, Proceedings</h5>
//  <h4><a href="https://link.springer.com/book/10.1007/978-3-030-94238-0">LNBIP, volume 438</a></h4>
//      <p className='mt-4'>Time zone of the conference: GMT+1 (Central European Standard Time)</p>
//      <p>Current Time:
//         <Clock
//           format={'HH:mm:ss'}
//           ticking={true}
//           className="mx-2" />
//       </p>
//      </Col>
//     <Col xs lg="1">
//      </Col>
//    </Row>
