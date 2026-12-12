export const exercises = {
  'leg-press': {
    name: 'Prensa de piernas', group: 'Piernas', movement: 'squat', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=6mKdqnesxAQ',
    cues: ['Ajusta el respaldo y apoya toda la planta del pie.', 'Flexiona hasta donde puedas mantener la pelvis apoyada.', 'Sube con control y mantén las rodillas alineadas con los pies.'],
  },
  'goblet-squat': {
    name: 'Sentadilla con mancuerna', group: 'Piernas', movement: 'squat', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=LpVfe4h3ckk',
    cues: ['Sostén la mancuerna cerca del pecho.', 'Flexiona rodillas y cadera en un recorrido cómodo.', 'Empuja el suelo con todo el pie para volver.'],
  },
  'chair-squat': {
    name: 'Sentadilla a silla', group: 'Piernas', movement: 'squat', equipment: 'bodyweight', unit: 'reps',
    cues: ['Coloca una silla firme contra la pared.', 'Lleva la cadera hacia atrás hasta tocar el asiento.', 'Vuelve a subir sin impulso y con el pie completamente apoyado.'],
  },
  'back-squat': {
    name: 'Sentadilla con barra', group: 'Piernas', movement: 'squat', equipment: 'barbell', unit: 'reps',
    cues: ['Coloca la barra sobre la parte alta de la espalda y ajusta los seguros del rack.', 'Flexiona cadera y rodillas con el pie completamente apoyado.', 'Sube con control sin perder la posición del tronco.'],
  },
  'machine-press': {
    name: 'Press de pecho en máquina', group: 'Pecho', movement: 'push', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=lw4uUkBl_HE',
    cues: ['Ajusta el asiento hasta alinear las asas con el centro del pecho.', 'Apoya espalda y pies, y empuja con las muñecas rectas.', 'Regresa lentamente, sin elevar los hombros.'],
  },
  'floor-press': {
    name: 'Press de pecho en el suelo con mancuernas', group: 'Pecho', movement: 'push', equipment: 'dumbbells', unit: 'reps',
    cues: ['Acuéstate con los pies apoyados y las mancuernas a ambos lados del pecho.', 'Empuja con las muñecas alineadas sobre los codos.', 'Baja hasta tocar suavemente el suelo con la parte posterior de los brazos.'],
  },
  'wall-push-up': {
    name: 'Flexión en pared', group: 'Pecho', movement: 'push', equipment: 'bodyweight', unit: 'reps',
    cues: ['Apoya las manos sobre una pared firme a la altura del pecho.', 'Acerca el pecho manteniendo el cuerpo alineado.', 'Empuja la pared y vuelve lentamente a la posición de inicio.'],
  },
  'lat-pulldown': {
    name: 'Jalón al pecho', group: 'Espalda', movement: 'vertical-pull', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=GVhOKjROSVA',
    cues: ['Ajusta la almohadilla sobre los muslos.', 'Lleva los codos hacia el suelo y la barra hacia el pecho alto.', 'Extiende los brazos con control, sin balancear el torso.'],
  },
  'cable-row': {
    name: 'Remo sentado en polea', group: 'Espalda', movement: 'row', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=nwdptbhYjTw',
    cues: ['Siéntate estable, con las rodillas ligeramente flexionadas.', 'Lleva el agarre hacia las costillas bajas.', 'Estira los brazos con control, sin inclinar el torso.'],
  },
  'machine-row': {
    name: 'Remo en máquina', group: 'Espalda', movement: 'row', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=roFws-EW4Xo',
    cues: ['Ajusta el asiento para alcanzar los agarres con los hombros relajados.', 'Lleva los codos atrás sin despegarte del respaldo o apoyo.', 'Deja que los brazos regresen despacio.'],
  },
  'supported-row': {
    name: 'Remo con mancuerna y apoyo', group: 'Espalda', movement: 'row', equipment: 'dumbbells', unit: 'reps',
    cues: ['Apoya una mano en una superficie firme y mantén estable el torso.', 'Lleva el codo hacia la cadera sin girar el cuerpo.', 'Baja la mancuerna con control y repite del otro lado.'],
  },
  'band-row': {
    name: 'Remo con banda', group: 'Espalda', movement: 'row', equipment: 'bands', unit: 'reps',
    cues: ['Revisa el estado de la banda y usa un anclaje firme a la altura del torso.', 'Lleva los codos atrás, con los hombros relajados.', 'Regresa lentamente sin soltar la tensión de golpe.'],
  },
  'prone-w': {
    name: 'Elevación de brazos en W', group: 'Espalda alta', movement: 'scapular', equipment: 'bodyweight', unit: 'reps',
    cues: ['Acuéstate boca abajo con los codos flexionados en forma de W.', 'Eleva suavemente manos y codos sin forzar el cuello.', 'Haz una pausa corta y vuelve al suelo.'],
  },
  'leg-curl': {
    name: 'Curl femoral sentado', group: 'Isquiotibiales', movement: 'knee-flexion', equipment: 'machines', unit: 'reps',
    cues: ['Alinea las rodillas con el eje de la máquina y ajusta las almohadillas.', 'Flexiona las rodillas manteniendo apoyada la cadera.', 'Regresa con control hasta un recorrido cómodo.'],
  },
  'glute-bridge': {
    name: 'Puente de glúteos', group: 'Glúteos', movement: 'hip-extension', equipment: 'bodyweight', unit: 'reps',
    cues: ['Acuéstate con los pies apoyados y las rodillas flexionadas.', 'Aprieta los glúteos y despega la cadera sin arquear la espalda.', 'Haz una pequeña pausa y baja despacio.'],
  },
  'dumbbell-hinge': {
    name: 'Peso muerto rumano con mancuernas', group: 'Glúteos e isquiotibiales', movement: 'hinge', equipment: 'dumbbells', unit: 'reps',
    cues: ['Practica primero el movimiento sin carga.', 'Con las rodillas suaves, lleva la cadera atrás y mantén las mancuernas junto a las piernas.', 'Vuelve a subir desde el punto donde aún puedas mantener tu postura.'],
  },
  'barbell-hinge': {
    name: 'Peso muerto rumano con barra', group: 'Glúteos e isquiotibiales', movement: 'hinge', equipment: 'barbell', unit: 'reps',
    cues: ['Empieza de pie con una carga controlable y la barra junto al cuerpo.', 'Lleva la cadera atrás con una ligera flexión de rodillas.', 'Vuelve a subir manteniendo la barra cerca de las piernas.'],
  },
  'shoulder-press': {
    name: 'Press de hombros con mancuernas', group: 'Hombros', movement: 'vertical-push', equipment: 'dumbbells', unit: 'reps',
    cues: ['Siéntate estable y lleva las mancuernas a la altura de los hombros.', 'Empuja hacia arriba sin inclinarte hacia atrás.', 'Baja lentamente dentro de un recorrido cómodo.'],
  },
  'lateral-raise': {
    name: 'Elevación lateral con mancuernas', group: 'Hombros', movement: 'shoulder-raise', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=dt-S7DpfDm0',
    cues: ['Elige mancuernas ligeras y flexiona un poco los codos.', 'Eleva los brazos dentro de un recorrido cómodo.', 'Baja despacio y mantén el torso quieto.'],
  },
  'calf-raise': {
    name: 'Elevación de talones con apoyo', group: 'Pantorrillas', movement: 'calf', equipment: 'bodyweight', unit: 'reps',
    cues: ['Apóyate en una superficie firme.', 'Eleva ambos talones y haz una pausa corta arriba.', 'Baja despacio hasta apoyar el pie.'],
  },
  plank: {
    name: 'Plancha de antebrazos', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'seconds',
    cues: ['Coloca los codos debajo de los hombros.', 'Mantén las costillas y la pelvis alineadas mientras respiras.', 'Apoya las rodillas si necesitas una versión más fácil.'],
  },
  'dead-bug': {
    name: 'Extensión alterna boca arriba', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    cues: ['Acuéstate boca arriba con cadera y rodillas flexionadas.', 'Extiende el brazo y la pierna contrarios sin arquear la espalda.', 'Regresa y alterna lados con control.'],
  },
  'cable-crossover': {
    name: 'Cristos en polea', group: 'Pecho', movement: 'chest-fly', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=XnaMi2Gb_9Q',
    cues: ['Coloca las poleas a la altura de los hombros y da un paso al frente.', 'Con los codos ligeramente flexionados, junta las manos frente al pecho.', 'Regresa despacio hasta sentir el estiramiento del pecho, sin adelantar los hombros.'],
  },
  'cable-fly-high-low': {
    name: 'Cristos en polea alta y baja', group: 'Pecho', movement: 'chest-fly', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=TmYsga_aOfo',
    cues: ['Polea alta: lleva las manos de arriba hacia la altura de la cadera.', 'Polea baja: lleva las manos de abajo hacia la altura de los hombros.', 'Mantén el pecho abierto y los codos fijos en todo el recorrido.'],
  },
  'decline-press': {
    name: 'Press de pecho inferior en máquina', group: 'Pecho', movement: 'chest-press', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=23o5nck9zy8',
    cues: ['Sube el asiento hasta arriba o uno o dos puntos menos; los codos quedarán más abajo.', 'Empuja hacia abajo y al frente sin despegar la espalda.', 'Al final del movimiento saca el pecho y contrae fuerte.'],
  },
  'push-up': {
    name: 'Lagartijas', group: 'Pecho', movement: 'chest-press', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=OgmRlOgwHw8',
    cues: ['Manos un poco más abiertas que los hombros y cuerpo en línea recta.', 'Baja el pecho cerca del suelo con los codos a unos 45 grados.', 'Empuja sin hundir la cadera.'],
  },
  'front-raise': {
    name: 'Elevaciones frontales con mancuernas', group: 'Hombros', movement: 'shoulder-raise', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=kLbvYQ-l4BA',
    cues: ['De pie, con las mancuernas frente a los muslos.', 'Sube los brazos al frente hasta la altura de los hombros.', 'Baja lento, sin balancear el cuerpo.'],
  },
  'rear-delt-raise': {
    name: 'Elevaciones posteriores con mancuernas', group: 'Hombro posterior', movement: 'rear-delt', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=qwV_zzYDsW8',
    cues: ['De pie, inclina el tronco al frente con la espalda recta.', 'Abre los brazos hacia los lados con los codos ligeramente flexionados.', 'Baja controlado sin encoger los hombros.'],
  },
  'seated-lateral-raise': {
    name: 'Elevaciones laterales sentado', group: 'Hombros', movement: 'shoulder-raise', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=kPIFxsLfDdY',
    cues: ['Siéntate con la espalda recta y las mancuernas a los lados.', 'Sube los brazos hasta la altura de los hombros, guiando con los codos.', 'Baja lento sin apoyar las mancuernas en el banco.'],
  },
  'seated-rear-delt': {
    name: 'Deltoides posterior sentado', group: 'Hombro posterior', movement: 'rear-delt', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=o19mbG8MBtI',
    cues: ['Sentado en la orilla del banco, inclina el pecho sobre los muslos.', 'Abre los brazos hacia los lados con los codos ligeramente flexionados.', 'Aprieta la parte de atrás del hombro y baja controlado.'],
  },
  'cable-rear-fly': {
    name: 'Elevaciones posteriores en polea', group: 'Hombro posterior', movement: 'rear-delt', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=eiD8sPcTIPY',
    cues: ['Toma los cables cruzados a la altura de los hombros.', 'Abre los brazos hacia atrás con los codos casi rectos.', 'Regresa despacio sin perder la postura.'],
  },
  'cable-front-raise': {
    name: 'Elevación frontal en polea baja', group: 'Hombros', movement: 'shoulder-raise', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=FA6Rs9teP_E',
    cues: ['Da la espalda a la polea baja y toma el agarre con una mano.', 'Sube el brazo al frente hasta la altura del hombro.', 'Baja lento; con mancuerna, alterna los brazos.'],
  },
  'machine-shoulder-press': {
    name: 'Press militar en máquina', group: 'Hombros', movement: 'shoulder-press', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=279lKY6gi5o',
    cues: ['Ajusta el asiento para que los agarres queden a la altura de los hombros.', 'Empuja hacia arriba sin bloquear los codos.', 'Baja controlado hasta la altura de las orejas. También puedes hacerlo con mancuernas.'],
  },
  'dumbbell-shrug': {
    name: 'Trapecio con mancuernas', group: 'Trapecio', movement: 'shrug', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=2oiKODXPKqM',
    cues: ['De pie, con las mancuernas a los lados.', 'Sube los hombros hacia las orejas sin flexionar los codos.', 'Sostén un segundo arriba y baja lento.'],
  },
  'leg-extension': {
    name: 'Extensión de cuádriceps en máquina', group: 'Cuádriceps', movement: 'quad', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=GwkdX6k9314',
    cues: ['Alinea la rodilla con el eje de la máquina y apoya el rodillo sobre el tobillo.', 'Extiende las piernas por completo y aprieta el cuádriceps.', 'Baja lento sin dejar caer el peso.'],
  },
  'single-leg-extension': {
    name: 'Extensión de cuádriceps a una pierna', group: 'Cuádriceps', movement: 'quad', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=iEccauq05Yc',
    cues: ['Ajusta la máquina igual que en la extensión con dos piernas.', 'Extiende una pierna a la vez hasta quedar recta.', 'Completa todas las repeticiones de un lado antes de cambiar.'],
  },
  'hip-adduction': {
    name: 'Aductores en máquina', group: 'Aductores', movement: 'adduction', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=gm8oEdCQg4o',
    cues: ['Siéntate con la espalda apoyada y las piernas abiertas sobre los cojines.', 'Cierra las piernas con fuerza hasta juntar los cojines.', 'Abre despacio sin dejar que el peso choque.'],
  },
  'lying-leg-curl': {
    name: 'Curl femoral acostado', group: 'Isquiotibiales', movement: 'hamstring', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=C9YlA0vmSHA',
    cues: ['Acuéstate boca abajo con el rodillo justo arriba de los talones.', 'Flexiona las rodillas sin levantar la cadera del banco.', 'Controla el regreso según el ritmo indicado.'],
  },
  'bulgarian-split-squat': {
    name: 'Sentadilla búlgara', group: 'Piernas', movement: 'lunge', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=IdilLr9nyuQ',
    cues: ['Apoya el empeine del pie de atrás sobre un banco.', 'Baja la rodilla trasera hacia el suelo con el tronco firme.', 'Empuja con el pie de adelante para subir.'],
  },
  'smith-lunge': {
    name: 'Desplantes en Smith', group: 'Piernas', movement: 'lunge', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=dQoMiwr8Vho',
    cues: ['Coloca la barra sobre la parte alta de la espalda y da un paso largo.', 'Baja hasta que ambas rodillas formen cerca de 90 grados.', 'Sube empujando con el pie de adelante. Usa poco peso.'],
  },
  'leg-press-calf': {
    name: 'Pantorrilla en prensa', group: 'Pantorrillas', movement: 'calf', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=n4y5lpdoi68',
    cues: ['Apoya solo la punta de los pies en la orilla baja de la plataforma.', 'Empuja con las puntas hasta estirar el tobillo por completo.', 'Baja lento hasta sentir el estiramiento de la pantorrilla.'],
  },
  'straight-arm-pulldown': {
    name: 'Pullover en polea', group: 'Espalda', movement: 'vertical-pull', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=dTbh56xxX-g',
    cues: ['Toma la barra o cuerda de la polea alta con los brazos casi rectos.', 'Inclínate un poco y lleva las manos hacia los muslos.', 'Sube controlado sin flexionar los codos.'],
  },
  'pull-up': {
    name: 'Dominadas', group: 'Espalda', movement: 'vertical-pull', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=8mhDd9Ahl1M',
    cues: ['Cuelga de la barra con las manos un poco más abiertas que los hombros.', 'Sube llevando el pecho hacia la barra.', 'Baja por completo con control.'],
  },
  'barbell-row': {
    name: 'Remo con barra', group: 'Espalda', movement: 'row', equipment: 'barbell', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=3adnRn0fXLY',
    cues: ['Inclina el tronco con la espalda recta y las rodillas ligeramente flexionadas.', 'Jala la barra hacia el abdomen con agarre abierto.', 'Baja controlado sin redondear la espalda.'],
  },
  'supinated-pulldown': {
    name: 'Jalón con agarre supino', group: 'Espalda', movement: 'vertical-pull', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=Hd5xwxjU8_A',
    cues: ['Toma la barra con las palmas viendo hacia ti.', 'Jala hacia el pecho con los codos hacia el frente.', 'Sube despacio hasta estirar los brazos.'],
  },
  'hammer-row': {
    name: 'Remo en Hammer', group: 'Espalda', movement: 'row', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=szWUsssDrGg',
    cues: ['Apoya el pecho en el cojín y toma los agarres.', 'Jala con los codos hacia atrás apretando la espalda.', 'Haz las repeticiones con agarre cerrado, medio y abierto.'],
  },
  'dumbbell-curl': {
    name: 'Curl con mancuernas', group: 'Bíceps', movement: 'biceps', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=rqy0oxx__sU',
    cues: ['De pie, con los codos pegados al cuerpo.', 'Sube las mancuernas girando las palmas hacia arriba.', 'Baja lento sin balancear el tronco.'],
  },
  'rope-hammer-curl': {
    name: 'Martillos con cuerda en polea', group: 'Bíceps', movement: 'biceps', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=gL428OTY9Bo',
    cues: ['Toma la cuerda de la polea baja con las palmas viéndose entre sí.', 'Flexiona los codos sin despegarlos del cuerpo.', 'Baja despacio hasta estirar los brazos.'],
  },
  'hammer-curl': {
    name: 'Martillos con mancuerna', group: 'Bíceps', movement: 'biceps', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=RHdacbwKbTo',
    cues: ['Sostén las mancuernas con las palmas viéndose entre sí.', 'Sube sin mover los codos de su lugar.', 'Mantén un ritmo constante en las 30 repeticiones.'],
  },
  'bench-press': {
    name: 'Press de pecho plano', group: 'Pecho', movement: 'chest-press', equipment: 'barbell', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=xxVztNVtoSE',
    cues: ['Acuéstate con los ojos debajo de la barra y los pies firmes en el suelo.', 'Baja la barra a la mitad del pecho con los codos a unos 45 grados.', 'Empuja hacia arriba sin despegar la espalda. También puedes usar mancuernas.'],
  },
  'dumbbell-fly': {
    name: 'Cristos con mancuernas', group: 'Pecho', movement: 'chest-fly', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=OrlXQdNwNwM',
    cues: ['Acostado, sube las mancuernas sobre el pecho con los codos un poco flexionados.', 'Abre los brazos en arco hasta sentir el estiramiento.', 'Cierra apretando el pecho. Usa un peso liviano.'],
  },
  'incline-dumbbell-press': {
    name: 'Press superior con mancuernas', group: 'Pecho', movement: 'chest-press', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=oTD5g77GgSA',
    cues: ['Inclina el banco entre 30 y 45 grados.', 'Baja las mancuernas a los lados del pecho superior.', 'Empuja hacia arriba juntándolas ligeramente. Usa un peso pesado.'],
  },
  'triceps-rope-pushdown': {
    name: 'Tríceps con cuerda', group: 'Tríceps', movement: 'triceps', equipment: 'cable', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=Fv7v6IAHc0I',
    cues: ['Toma la cuerda de la polea alta con los codos pegados al cuerpo.', 'Extiende los brazos y separa la cuerda al final.', 'Sube despacio sin mover los codos.'],
  },
  'skull-crusher': {
    name: 'Rompecráneos', group: 'Tríceps', movement: 'triceps', equipment: 'dumbbells', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=_n194KVOxLU',
    cues: ['Acostado, sube las mancuernas o la barra sobre el pecho.', 'Flexiona solo los codos y baja el peso hacia la frente.', 'Extiende los brazos sin abrir los codos.'],
  },
  'machine-dip': {
    name: 'Fondos en máquina', group: 'Tríceps', movement: 'triceps', equipment: 'machines', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=lzgdTSng91A',
    cues: ['Siéntate con la espalda apoyada y toma los agarres cerrados.', 'Empuja hacia abajo hasta extender los codos.', 'Sube controlado sin encoger los hombros.'],
  },
  'russian-twist': {
    name: 'Giros rusos', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=RWVdiCURfig',
    cues: ['Sentado, inclina el tronco hacia atrás con la espalda recta.', 'Gira el tronco de un lado al otro.', 'Cuenta una repetición por cada lado.'],
  },
  'bicycle-crunch': {
    name: 'Crunch bicicleta', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=ibGRT6byKHI',
    cues: ['Acostado, manos detrás de la cabeza sin jalar el cuello.', 'Lleva el codo hacia la rodilla contraria mientras estiras la otra pierna.', 'Alterna los lados con control.'],
  },
  'side-plank-crunch': {
    name: 'Plancha lateral con crunch', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=wREfZ9rT4FY',
    cues: ['Apóyate de lado sobre el antebrazo con la cadera arriba.', 'Lleva el codo de arriba hacia la rodilla de arriba.', 'Haz todas las repeticiones y cambia de lado.'],
  },
  'side-plank': {
    name: 'Plancha lateral', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'seconds',
    video: 'https://www.youtube.com/watch?v=kyOeSuh7LLo',
    cues: ['Apóyate de lado sobre el antebrazo, con el codo debajo del hombro.', 'Sube la cadera hasta formar una línea recta.', 'Sostén el tiempo indicado por cada lado.'],
  },
  'air-bicycle': {
    name: 'Bicicleta', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=Q5b2E65cces',
    cues: ['Acostado, con la zona lumbar pegada al suelo.', 'Pedalea en el aire con las piernas.', 'Mantén el abdomen apretado todo el tiempo.'],
  },
  'alternate-leg-raise': {
    name: 'Elevación de pierna alterna', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=kdJj6w1XRrQ',
    cues: ['Acostado o apoyado en los antebrazos, con las piernas estiradas.', 'Sube una pierna y luego la otra sin tocar el suelo.', 'Cuenta una repetición por cada pierna.'],
  },
  'leg-raise': {
    name: 'Elevación de piernas completas', group: 'Abdomen', movement: 'core', equipment: 'bodyweight', unit: 'reps',
    video: 'https://www.youtube.com/watch?v=bz-sVK8jHgE',
    cues: ['Acostado, con las manos debajo de la cadera.', 'Sube ambas piernas estiradas hasta 90 grados.', 'Bájalas lento sin arquear la espalda baja.'],
  },
};

const knee = ['leg-press', 'goblet-squat', 'chair-squat'];
const push = ['machine-press', 'floor-press', 'wall-push-up'];
const pull = ['cable-row', 'machine-row', 'supported-row', 'band-row', 'prone-w'];
const hip = ['glute-bridge', 'leg-curl'];
const core = ['plank', 'dead-bug'];

function chooseDays(available, count, preferred) {
  let best = [];
  let bestScore = Infinity;

  function visit(days, nextIndex) {
    if (days.length === count) {
      const gaps = days.map((day, index) => (days[index + 1] ?? days[0] + 7) - day);
      const score = gaps.reduce((sum, gap) => sum + gap ** 2, 0) -
        days.filter(day => preferred.includes(day)).length;
      if (score < bestScore) {
        best = days;
        bestScore = score;
      }
      return;
    }

    for (let index = nextIndex; index <= available.length - (count - days.length); index++) {
      visit([...days, available[index]], index + 1);
    }
  }

  visit([], 0);
  return best;
}

function buildExercise(id, level, goal, minutes, index) {
  const { unit, movement } = exercises[id];
  const timed = unit === 'seconds';
  const mainLift = ['squat', 'push', 'row', 'hinge'].includes(movement);
  const strength = goal === 'strength' && level >= 3 && mainLift;
  const short = minutes < 30;
  const mainSets = level === 5 && index === 0 && minutes >= 45 ? 4 : 3;
  const sets = short || level === 1 ? 1 : level >= 3 && mainLift && goal !== 'habit' ? mainSets : 2;

  return {
    id,
    sets,
    min: timed ? 15 : strength ? 6 : goal === 'fitness' ? 10 : 8,
    max: timed ? 25 : strength ? 8 : goal === 'fitness' ? 15 : 12,
    rest: timed ? 60 : strength ? 150 : mainLift ? 120 : 75,
    rir: timed ? null : level === 1 ? 4 : level === 2 ? 3 : 2,
  };
}

function fitSession(work, minutes) {
  // Allow time for warm-up, transitions, each exercise's first set and a cooldown.
  const firstSetSeconds = 100;
  let secondsLeft = minutes * 60 - 360 - work.length * firstSetSeconds;
  return work.map(entry => {
    const extraSetSeconds = entry.rest + 40;
    const extraSets = Math.min(entry.sets - 1, Math.max(0, Math.floor(secondsLeft / extraSetSeconds)));
    secondsLeft -= extraSets * extraSetSeconds;
    return { ...entry, sets: 1 + extraSets };
  });
}

function guides(work) {
  const movements = new Set(work.map(({ id }) => exercises[id].movement));
  const lower = ['squat', 'hinge', 'hip-extension', 'knee-flexion', 'calf'].some(id => movements.has(id));
  const upper = ['push', 'row', 'vertical-pull', 'vertical-push', 'shoulder-raise', 'scapular'].some(id => movements.has(id));
  const warmup = ['Empieza con unos minutos de caminata o pedaleo suave.'];
  const cooldown = ['Camina lentamente y deja que la respiración vuelva a un ritmo cómodo.'];

  if (lower) {
    warmup.push('Mueve cadera y tobillos dentro de un rango cómodo. Ensaya el primer movimiento de piernas sin carga.');
    cooldown.push('Si te resulta cómodo, haz un estiramiento suave de las piernas durante 15 a 20 segundos, sin rebotes.');
  }
  if (upper) {
    warmup.push('Mueve suavemente hombros y escápulas. Ensaya el primer movimiento de torso con una carga ligera.');
    if (movements.has('push') || movements.has('vertical-push')) {
      cooldown.push('Si te resulta cómodo, abre el pecho con el antebrazo contra una pared durante 15 a 20 segundos por lado.');
    }
    if (movements.has('row') || movements.has('vertical-pull') || movements.has('scapular')) {
      cooldown.push('Si te resulta cómodo, extiende los brazos al frente y relaja los hombros durante 15 a 20 segundos.');
    }
  }

  warmup.push('Si el primer ejercicio lleva carga, haz una serie de aproximación ligera y corta antes de las series de trabajo.');
  return { warmup, cooldown };
}

export function createProgram(profile, { limit = 7, preferred = [] } = {}) {
  if (!Array.isArray(profile?.days)) return [];
  const available = [...new Set(profile.days)].filter(day => Number.isInteger(day) && day >= 0 && day <= 6).sort((a, b) => a - b);
  if (!available.length) return [];

  const level = Number.isInteger(profile.experience) && profile.experience >= 1 && profile.experience <= 5 ? profile.experience : 1;
  const minutes = Number.isFinite(profile.minutes) && profile.minutes >= 15 ? profile.minutes : 30;
  const exerciseLimit = minutes < 25 ? 3 : minutes < 40 ? 4 : 5;
  const equipment = new Set(['bodyweight', ...(Array.isArray(profile.equipment) ? profile.equipment : [])]);
  const avoid = new Set(Array.isArray(profile.avoid) ? profile.avoid : []);
  const canUse = id => equipment.has(exercises[id].equipment) && !avoid.has(id);
  const squatOptions = level >= 4 ? ['back-squat', ...knee] : knee;
  const hipOptions = level >= 4 ? ['barbell-hinge', 'dumbbell-hinge', 'leg-curl', 'glute-bridge'] :
    level >= 2 ? ['dumbbell-hinge', 'leg-curl', 'glute-bridge'] : hip;
  const maxDays = level === 1 || profile.goal === 'habit' ? 2 : level === 2 ? 3 : 4;
  const days = chooseDays(available, Math.min(maxDays, available.length, limit), preferred);
  const gaps = days.map((day, index) => (days[index + 1] ?? days[0] + 7) - day);
  const split = days.length >= 4 || gaps.includes(1);
  const start = (gaps.indexOf(Math.max(...gaps)) + 1) % days.length;

  return days.flatMap((day, index) => {
    const rotation = (index - start + days.length) % days.length;
    const upper = split && rotation % 2 === 0;
    const kind = !split ? 'full' : upper ? 'upper' : 'lower';
    const title = !split ? 'Cuerpo completo' : upper ? 'Torso' : 'Pierna y abdomen';
    const patterns = !split ? [squatOptions, push, pull, hipOptions, core, ['calf-raise']] :
      upper ? [push, pull, ['lat-pulldown'], ['shoulder-press', 'lateral-raise'], core] :
        [squatOptions, hipOptions, ['calf-raise'], core, ['leg-curl', 'glute-bridge']];
    const ids = [];
    for (const options of patterns) {
      const id = options.find(candidate => canUse(candidate) && !ids.includes(candidate));
      if (id) ids.push(id);
    }
    if (!ids.length) return [];

    const prescription = ids.slice(0, exerciseLimit).map((id, index) => buildExercise(id, level, profile.goal, minutes, index));
    const work = fitSession(prescription, minutes);
    return [{ id: `day-${day}`, day, title, kind, minutes, exercises: work, ...guides(work) }];
  });
}

export function adaptProgram(profile, previousProgram, checkin) {
  const program = previousProgram?.length ? previousProgram : createProgram(profile);
  if (checkin?.pain === true) {
    return {
      program,
      reason: 'Omite el movimiento que te provocó dolor. Marca el ejercicio en tu perfil para revisar alternativas.',
    };
  }
  if (checkin?.recovered === false || checkin?.technique === false) {
    const baseline = new Map(createProgram(profile).map(session => [session.day, session]));
    return {
      program: program.map(session => ({
        ...session,
        exercises: session.exercises.map(entry => {
          const original = baseline.get(session.day)?.exercises.find(exercise => exercise.id === entry.id) ?? entry;
          return { ...entry, sets: Math.max(1, Math.min(entry.sets, original.sets - 1)), rir: entry.rir === null ? null : Math.max(entry.rir, 4) };
        }),
      })),
      reason: 'Reduce las series y deja más repeticiones en reserva para practicar los movimientos y recuperar.',
    };
  }
  if (!checkin?.completed || !checkin.recovered || !checkin.technique || checkin.pain !== false) {
    return { program, reason: 'Mantén la semana mientras reúnes datos de asistencia, técnica y recuperación.' };
  }
  return { program, reason: 'Buen ritmo. Repite la semana y revisa la carga por ejercicio con tu historial.' };
}
