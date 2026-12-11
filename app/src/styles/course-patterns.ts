import { courseColors, type CourseName } from '../constants/course-colors'

const SVG_NS = 'http://www.w3.org/2000/svg'

const patternId = (course: CourseName) => `stripe-${course.replace(/[^a-zA-Z0-9]/g, '-')}`

// Fill value referencing a course's stripe pattern; usable as a Vega-Lite
// fill scale range value because charts render to SVG.
export const coursePatternFill = (course: CourseName) => `url(#${patternId(course)})`

// Adds a hidden <svg> holding a diagonal stripe pattern per course (course
// color stripes on white). Chart marks reference them via coursePatternFill.
export function injectCoursePatterns(): void {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'

  const defs = document.createElementNS(SVG_NS, 'defs')
  for (const [course, color] of Object.entries(courseColors) as [CourseName, string][]) {
    const pattern = document.createElementNS(SVG_NS, 'pattern')
    pattern.setAttribute('id', patternId(course))
    pattern.setAttribute('width', '10')
    pattern.setAttribute('height', '10')
    pattern.setAttribute('patternUnits', 'userSpaceOnUse')
    pattern.setAttribute('patternTransform', 'rotate(45)')

    const background = document.createElementNS(SVG_NS, 'rect')
    background.setAttribute('width', '10')
    background.setAttribute('height', '10')
    background.setAttribute('fill', '#ffffff')

    const stripe = document.createElementNS(SVG_NS, 'line')
    stripe.setAttribute('x1', '0')
    stripe.setAttribute('y1', '0')
    stripe.setAttribute('x2', '0')
    stripe.setAttribute('y2', '10')
    stripe.setAttribute('stroke', color)
    stripe.setAttribute('stroke-width', '2')

    pattern.append(background, stripe)
    defs.append(pattern)
  }

  svg.append(defs)
  document.body.prepend(svg)
}
