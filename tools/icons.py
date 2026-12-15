# Iconos de la app (identidad Coach): figura en handstand sobre la vertical. python3 tools/icons.py
import cairocffi as cairo, math, os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
NAVY=(0x0b/255,0x17/255,0x26/255);SKY=(0x4f/255,0xb3/255,0xe8/255);OR=(1,0x7a/255,0x1a/255);WH=(1,1,1)
def icon(size,name,pad=0.0):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,size,size);c=cairo.Context(s)
    c.set_source_rgb(*NAVY);c.paint()
    u=size*(1-2*pad)/100;o=size*pad;P=lambda x,y:(o+x*u,o+y*u)
    # vertical de referencia
    c.set_source_rgba(*SKY,.9);c.set_line_width(3*u);c.set_dash([6*u,5*u]);c.move_to(*P(50,8));c.line_to(*P(50,88));c.stroke();c.set_dash([])
    # suelo
    c.set_source_rgba(*SKY,1);c.set_line_width(4.5*u);c.set_line_cap(cairo.LINE_CAP_ROUND);c.move_to(*P(24,86));c.line_to(*P(76,86));c.stroke()
    # cuerpo invertido: manos en el suelo, brazos rectos, cabeza entre los brazos, tronco y piernas en la vertical
    c.set_source_rgb(*WH);c.set_line_width(7*u);c.set_line_join(cairo.LINE_JOIN_ROUND);c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(*P(35,84));c.line_to(*P(43,57));c.line_to(*P(57,57));c.line_to(*P(65,84));c.stroke()
    c.move_to(*P(50,57));c.line_to(*P(50,22));c.stroke()
    c.arc(*P(50,68),5.6*u,0,2*math.pi);c.fill()
    # pies: acento naranja
    c.set_source_rgb(*OR);c.arc(*P(50,17),6.5*u,0,2*math.pi);c.fill()
    s.write_to_png(name)
icon(180,'coach-180.png',.06);icon(192,'coach-192.png',.06);icon(512,'coach-512.png',.06);icon(512,'coach-maskable-512.png',.16)
