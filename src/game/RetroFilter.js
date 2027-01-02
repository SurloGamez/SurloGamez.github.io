import * as Phaser from 'phaser'
import { PALETTE } from './art/style.js'

const NODE = 'FilterRetro'

const paletteChecks = PALETTE.map((hex) => {
  const { redGL, greenGL, blueGL } = Phaser.Display.Color.HexStringToColor(hex)
  const color = [redGL, greenGL, blueGL].map((n) => n.toFixed(4)).join(', ')
  return `  consider(vec3(${color}), color, nearest, best);`
}).join('\n')

// Each block takes the color of the single point at its middle, so edges stay hard
const fragmentShader = `
#pragma phaserTemplate(shaderName)
precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 resolution;
uniform vec2 origin;
uniform float blockSize;
varying vec2 outTexCoord;

void consider(vec3 candidate, vec3 color, inout vec3 nearest, inout float best) {
  vec3 difference = (candidate - color) * vec3(0.55, 0.77, 0.33); // eyes notice green most
  float distance = dot(difference, difference);
  if (distance < best) {
    best = distance;
    nearest = candidate;
  }
}

void main() {
  vec2 pixel = outTexCoord * resolution - origin;
  vec2 middle = (floor(pixel / blockSize) + 0.5) * blockSize + origin;
  vec2 point = clamp(floor(middle) + 0.5, vec2(0.5), resolution - 0.5);
  vec3 color = texture2D(uMainSampler, point / resolution).rgb;
  vec3 nearest = color;
  float best = 1000.0;
${paletteChecks}
  gl_FragColor = vec4(nearest, 1.0);
}
`

/** Draws the filter. Registered with the game in createGallery.js. */
class RetroNode extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader {
  constructor(manager) {
    super(NODE, manager, null, fragmentShader)
  }

  setupUniforms(filter, { width, height }) {
    this.programManager.setUniform('resolution', [width, height])
    this.programManager.setUniform('origin', [filter.originX, height - filter.originY])
    this.programManager.setUniform('blockSize', filter.blockSize)
  }
}

export const retroRenderNodes = { [NODE]: RetroNode }

/** Hard-edged pixels in a limited palette. Add it to a camera's filters. */
export class RetroFilter extends Phaser.Filters.Controller {
  constructor(camera) {
    super(camera, NODE)
    this.blockSize = 1 // screen pixels
    // Screen position the grid is anchored to. Following the world keeps it from shimmering.
    // Use whole numbers with a whole blockSize, or straight edges get uneven
    this.originX = 0
    this.originY = 0
  }
}
