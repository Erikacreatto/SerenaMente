import {
	View,
	Text,
	Image,
	Pressable,
	ScrollView,
	StyleSheet,
	ActivityIndicator,
	Alert,
	Animated,
	Easing,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import type { Pratica } from '../components/PraticaCard';
import imagens from '../data/imagens';
import videos from '../data/videos';
import audios from '../data/audios';

export default function Detalhes(props: any) {
	const db = useSQLiteContext();
	const id = props.route.params.id;
	const [pratica, setPratica] = useState<Pratica | null>(null);
	const [carregando, setCarregando] = useState(true);
	const [mostrarPassos, setMostrarPassos] = useState(false);

	useEffect(() => {
		carregarPratica();
	}, []);

	async function carregarPratica() {
		const resultado = (await db.getFirstAsync(
			`SELECT * FROM praticas WHERE id = ?`,
			id
		)) as Pratica;
		setPratica(resultado);
		setCarregando(false);
	}

	async function adicionarSessao() {
		if (!pratica) return;

		await db.runAsync(
			`INSERT INTO sessao (nome, duracao, concluida) VALUES (?, ?, ?)`,
			pratica.nome,
			pratica.duracao,
			0
		);
		Alert.alert('Pronto', 'Prática adicionada à sua sessão!');
	}

	if (carregando) {
		return (
			<View style={styles.centro}>
				<ActivityIndicator size="large" color="#7a9e7e" />
			</View>
		);
	}

	if (!pratica) {
		return (
			<View style={styles.centro}>
				<Text style={styles.aviso}>Prática não encontrada.</Text>
			</View>
		);
	}

	const videoSource = videos[pratica.imagem];
	const audioSource = audios[pratica.imagem];
	const imagemSource =
		imagens[pratica.imagem] || require('../assets/praticas/relaxamento_capa.jpg');

	const isRespiracao =
		pratica.nome?.toLowerCase().includes('pranayama') ||
		pratica.nome?.toLowerCase().includes('nadi') ||
		pratica.subcategoria?.toLowerCase().includes('pranayama') ||
		pratica.subcategoria?.toLowerCase().includes('respira');

	return (
		<ScrollView style={styles.scroll}>
			{videoSource ? (
				<PlayerVideo source={videoSource} />
			) : (
				<Image
					source={imagemSource}
					style={styles.foto}
					resizeMode="cover"
				/>
			)}

			<View style={styles.conteudo}>
				<Text style={styles.nome}>{pratica.nome}</Text>
				<View style={styles.tags}>
					<Text style={styles.tag}>{pratica.modalidade}</Text>
					<Text style={styles.tag}>{pratica.subcategoria}</Text>
					<Text style={styles.tag}>{pratica.nivel}</Text>
					<Text style={styles.tag}>{pratica.duracao} min</Text>
				</View>

				<Text style={styles.descricao}>{pratica.descricao}</Text>

				{/* Bloco unificado para Pranayamas (Áudio integrado + Guia Visual) */}
				{isRespiracao ? (
					<GuiaRespiracao
						nomePratica={pratica.nome}
						audioSource={audioSource}
					/>
				) : (
					/* Player separado apenas para práticas sem Guia Visual (ex.: Meditações) */
					audioSource ? <PlayerAudio source={audioSource} /> : null
				)}

				<Temporizador duracaoMinutos={pratica.duracao} />

				{/* Sanfona (Accordion) do Passo a Passo recolhida por padrão */}
				{pratica.passos ? (
					<View style={styles.accordionContainer}>
						<Pressable
							style={styles.accordionBotao}
							onPress={() => setMostrarPassos(!mostrarPassos)}
						>
							<Text style={styles.accordionBotaoTexto}>
								{mostrarPassos
									? 'Ocultar instruções escritas ▴'
									: 'Ver instruções escritas ▾'}
							</Text>
						</Pressable>

						{mostrarPassos && (
							<View style={styles.passosBox}>
								<Text style={styles.passosTitulo}>Como fazer</Text>
								{pratica.passos.split('\n').map((passo, indice) => (
									<Text key={indice} style={styles.passosTexto}>
										{passo}
									</Text>
								))}
							</View>
						)}
					</View>
				) : null}

				<Pressable style={styles.button} onPress={adicionarSessao}>
					<Text style={styles.buttonText}>Adicionar à sessão</Text>
				</Pressable>
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	scroll: {
		flex: 1,
		backgroundColor: '#f0edf4',
	},
	centro: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#f5f0e8',
	},
	aviso: {
		fontSize: 16,
		color: '#6b6560',
	},
	foto: {
		width: '100%',
		height: 240,
	},
	semFoto: {
		width: '100%',
		height: 240,
		backgroundColor: '#e3ebe3',
	},
	conteudo: {
		padding: 20,
	},
	nome: {
		fontSize: 26,
		fontWeight: 'bold',
		color: '#5f8563',
		marginBottom: 12,
	},
	tags: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		marginBottom: 16,
	},
	tag: {
		backgroundColor: '#ece9f5',
		color: '#5a4f8a',
		fontSize: 13,
		fontWeight: 'bold',
		borderRadius: 20,
		paddingVertical: 6,
		paddingHorizontal: 12,
		marginRight: 8,
		marginBottom: 8,
		overflow: 'hidden',
	},
	descricao: {
		fontSize: 16,
		color: '#4a4541',
		lineHeight: 24,
		marginBottom: 20,
	},
	audioBox: {
		backgroundColor: '#ece9f5',
		borderRadius: 12,
		padding: 16,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 16,
	},
	audioTitulo: {
		fontSize: 16,
		fontWeight: 'bold',
		color: '#5a4f8a',
	},
	audioSubtitulo: {
		fontSize: 13,
		color: '#6b6560',
		marginTop: 2,
	},
	audioBotao: {
		backgroundColor: '#826590',
		paddingVertical: 10,
		paddingHorizontal: 18,
		borderRadius: 10,
	},
	audioBotaoTexto: {
		color: '#ffffff',
		fontWeight: 'bold',
		fontSize: 14,
	},
	respiracaoBox: {
		backgroundColor: '#ffffff',
		borderRadius: 12,
		padding: 20,
		alignItems: 'center',
		marginBottom: 20,
	},
	audioIntegradoBarra: {
		width: '100%',
		backgroundColor: '#f5f3fa',
		borderRadius: 10,
		paddingVertical: 10,
		paddingHorizontal: 14,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 16,
		borderWidth: 1,
		borderColor: '#e4dff2',
	},
	dicaSilencio: {
		fontSize: 12,
		color: '#8a837e',
		fontStyle: 'italic',
		textAlign: 'center',
		marginBottom: 16,
		paddingHorizontal: 8,
	},
	audioIntegradoTexto: {
		fontSize: 14,
		fontWeight: 'bold',
		color: '#5a4f8a',
	},
	audioIntegradoSubtexto: {
		fontSize: 12,
		color: '#6b6560',
	},
	audioIntegradoBotao: {
		backgroundColor: '#826590',
		paddingVertical: 6,
		paddingHorizontal: 14,
		borderRadius: 8,
	},
	audioIntegradoBotaoTexto: {
		color: '#ffffff',
		fontWeight: 'bold',
		fontSize: 13,
	},
	respiracaoTitulo: {
		fontSize: 16,
		fontWeight: 'bold',
		color: '#5a4f8a',
	},
	respiracaoSubtitulo: {
		fontSize: 13,
		color: '#6b6560',
		marginTop: 4,
		marginBottom: 16,
	},
	circuloContainer: {
		width: 170,
		height: 170,
		alignItems: 'center',
		justifyContent: 'center',
		marginVertical: 10,
	},
	circuloLimite: {
		position: 'absolute',
		width: 155,
		height: 155,
		borderRadius: 77.5,
		borderWidth: 1.5,
		borderStyle: 'dashed',
		borderColor: '#d5cfe6',
	},
	circuloAnimado: {
		width: 100,
		height: 100,
		borderRadius: 50,
		backgroundColor: '#ece9f5',
		borderWidth: 2,
		borderColor: '#7a9e7e',
	},
	circuloTextoContainer: {
		position: 'absolute',
		alignItems: 'center',
	},
	faseTexto: {
		fontSize: 17,
		fontWeight: 'bold',
		color: '#5f8563',
	},
	segundosFaseTexto: {
		fontSize: 14,
		fontWeight: 'bold',
		color: '#5a4f8a',
		marginTop: 2,
	},
	ciclosTexto: {
		fontSize: 13,
		color: '#6b6560',
		marginTop: 12,
		marginBottom: 14,
	},
	timerBox: {
		backgroundColor: '#ffffff',
		borderRadius: 12,
		padding: 16,
		alignItems: 'center',
		marginBottom: 20,
	},
	timerTitulo: {
		fontSize: 14,
		color: '#979594',
		fontWeight: 'bold',
	},
	timerDisplay: {
		fontSize: 40,
		fontWeight: 'bold',
		color: '#5f8563',
		marginVertical: 8,
	},
	timerBotoes: {
		flexDirection: 'row',
		gap: 12,
	},
	timerBotao: {
		backgroundColor: '#7a9e7e',
		paddingVertical: 10,
		paddingHorizontal: 24,
		borderRadius: 10,
	},
	timerBotaoPausar: {
		backgroundColor: '#826590',
	},
	timerBotaoTexto: {
		color: '#ffffff',
		fontWeight: 'bold',
		fontSize: 15,
	},
	timerBotaoSecundario: {
		borderWidth: 1.5,
		borderColor: '#979594',
		paddingVertical: 10,
		paddingHorizontal: 20,
		borderRadius: 10,
	},
	timerBotaoSecundarioTexto: {
		color: '#6b6560',
		fontWeight: 'bold',
		fontSize: 15,
	},
	accordionContainer: {
		marginBottom: 8,
	},
	accordionBotao: {
		backgroundColor: '#e8e3f2',
		paddingVertical: 12,
		paddingHorizontal: 16,
		borderRadius: 12,
		alignItems: 'center',
	},
	accordionBotaoTexto: {
		color: '#5a4f8a',
		fontSize: 15,
		fontWeight: 'bold',
	},
	passosBox: {
		backgroundColor: '#ffffff',
		borderRadius: 12,
		padding: 16,
		marginTop: 10,
	},
	passosTitulo: {
		fontSize: 18,
		fontWeight: 'bold',
		color: '#3d3935',
		marginBottom: 10,
	},
	passosTexto: {
		fontSize: 17,
		color: '#4a4541',
		lineHeight: 26,
		marginBottom: 14,
	},
	button: {
		backgroundColor: '#7a9e7e',
		padding: 16,
		borderRadius: 12,
		alignItems: 'center',
		marginTop: 16,
	},
	buttonText: {
		color: '#ffffff',
		fontSize: 16,
		fontWeight: 'bold',
	},
});

// --- SUBCOMPONENTE DE VÍDEO ---
function PlayerVideo({ source }: { source: any }) {
	const player = useVideoPlayer(source, (player) => {
		player.loop = true;
	});

	return (
		<VideoView
			style={styles.foto}
			player={player}
			nativeControls
		/>
	);
}

// --- SUBCOMPONENTE DE ÁUDIO (STANDALONE) ---
function PlayerAudio({ source }: { source: any }) {
	const player = useAudioPlayer(source);
	const status = useAudioPlayerStatus(player);

	function alternarAudio() {
		if (status.playing) {
			player.pause();
		} else {
			player.play();
		}
	}

	return (
		<View style={styles.audioBox}>
			<View>
				<Text style={styles.audioTitulo}>Áudio guiado / Ambiente</Text>
				<Text style={styles.audioSubtitulo}>
					{status.playing ? 'Reproduzindo...' : 'Toque para ouvir durante a prática'}
				</Text>
			</View>
			<Pressable style={styles.audioBotao} onPress={alternarAudio}>
				<Text style={styles.audioBotaoTexto}>
					{status.playing ? 'Pausar' : 'Ouvir'}
				</Text>
			</Pressable>
		</View>
	);
}

// --- SUBCOMPONENTE COMPACTO DE ÁUDIO INTEGRADO AO GUIA ---
function AudioIntegrado({ source }: { source: any }) {
	const player = useAudioPlayer(source);
	const status = useAudioPlayerStatus(player);

	function alternarAudio() {
		if (status.playing) {
			player.pause();
		} else {
			player.play();
		}
	}

	return (
		<View style={styles.audioIntegradoBarra}>
			<View>
				<Text style={styles.audioIntegradoTexto}>Condução em áudio</Text>
				<Text style={styles.audioIntegradoSubtexto}>
					{status.playing ? 'Ouvindo explicação...' : 'Explicação e ritmo guiado'}
				</Text>
			</View>
			<Pressable style={styles.audioIntegradoBotao} onPress={alternarAudio}>
				<Text style={styles.audioIntegradoBotaoTexto}>
					{status.playing ? 'Pausar' : 'Ouvir'}
				</Text>
			</Pressable>
		</View>
	);
}

// --- SUBCOMPONENTE DE GUIA DE RESPIRAÇÃO VISUAL (PRANAYAMAS) ---
function GuiaRespiracao({
	nomePratica,
	audioSource,
}: {
	nomePratica: string;
	audioSource?: any;
}) {
	const isNadi = nomePratica.toLowerCase().includes('nadi');

	const [ativo, setAtivo] = useState(false);
	const [fase, setFase] = useState('Pronto');
	const [instrucao, setInstrucao] = useState(
		isNadi ? 'Narinas alternadas • 4 - 4 - 6' : 'Abdômen • Costelas • Peito'
	);
	const [segundosFase, setSegundosFase] = useState(0);
	const [ciclos, setCiclos] = useState(0);

	const escala = useState(new Animated.Value(1))[0];

	useEffect(() => {
		if (!ativo) {
			escala.stopAnimation();
			Animated.timing(escala, {
				toValue: 1,
				duration: 400,
				useNativeDriver: true,
			}).start();
			setFase('Pronto');
			setInstrucao(
				isNadi ? 'Narinas alternadas • 4 - 4 - 6' : 'Abdômen • Costelas • Peito'
			);
			setSegundosFase(0);
			return;
		}

		let cancelado = false;

		async function executarEtapa(
			tituloFase: string,
			detalhe: string,
			duracaoSeg: number,
			escalaAlvo: number | null,
			estiloHaptic: Haptics.ImpactFeedbackStyle
		) {
			setFase(tituloFase);
			setInstrucao(detalhe);
			Haptics.impactAsync(estiloHaptic);

			if (escalaAlvo !== null) {
				Animated.timing(escala, {
					toValue: escalaAlvo,
					duration: duracaoSeg * 1000,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: true,
				}).start();
			}

			for (let s = duracaoSeg; s >= 1; s--) {
				if (cancelado) return false;
				setSegundosFase(s);
				await new Promise((r) => setTimeout(r, 1000));
			}
			return !cancelado;
		}

		async function executarCiclo() {
			while (!cancelado) {
				if (isNadi) {
					if (!(await executarEtapa('Inspire', 'Narina esquerda', 4, 1.55, Haptics.ImpactFeedbackStyle.Light))) return;
					if (!(await executarEtapa('Segure', 'Feche ambas as narinas', 4, null, Haptics.ImpactFeedbackStyle.Soft))) return;
					if (!(await executarEtapa('Expire', 'Narina direita', 6, 1.0, Haptics.ImpactFeedbackStyle.Light))) return;

					if (!(await executarEtapa('Inspire', 'Narina direita', 4, 1.55, Haptics.ImpactFeedbackStyle.Light))) return;
					if (!(await executarEtapa('Segure', 'Feche ambas as narinas', 4, null, Haptics.ImpactFeedbackStyle.Soft))) return;
					if (!(await executarEtapa('Expire', 'Narina esquerda', 6, 1.0, Haptics.ImpactFeedbackStyle.Light))) return;
				} else {
					if (!(await executarEtapa('Inspire', 'Abdômen → Costelas → Peito', 6, 1.55, Haptics.ImpactFeedbackStyle.Light))) return;
					if (!(await executarEtapa('Segure', 'Pulmões cheios', 2, null, Haptics.ImpactFeedbackStyle.Soft))) return;
					if (!(await executarEtapa('Expire', 'Peito → Costelas → Abdômen', 6, 1.0, Haptics.ImpactFeedbackStyle.Light))) return;
				}

				if (!cancelado) {
					setCiclos((c) => c + 1);
				}
			}
		}

		executarCiclo();

		return () => {
			cancelado = true;
		};
	}, [ativo, isNadi]);

	return (
		<View style={styles.respiracaoBox}>
			{/* Barra compacta de áudio integrada no topo do card, se houver áudio cadastrado */}
			{audioSource ? (
				<>
					<AudioIntegrado source={audioSource} />
					<Text style={styles.dicaSilencio}>
						Ou, se preferir praticar em silêncio, acompanhe apenas o guia visual abaixo:
					</Text>
				</>
			) : null}

			<Text style={styles.respiracaoTitulo}>
				{isNadi ? 'Guia Visual • Nadi Shodhana' : 'Guia Visual • Dirga Pranayama'}
			</Text>
			<Text style={styles.respiracaoSubtitulo}>{instrucao}</Text>

			<View style={styles.circuloContainer}>
				<View style={styles.circuloLimite} />
				<Animated.View
					style={[
						styles.circuloAnimado,
						{ transform: [{ scale: escala }] },
					]}
				/>
				<View style={styles.circuloTextoContainer}>
					<Text style={styles.faseTexto}>{fase}</Text>
					{ativo && <Text style={styles.segundosFaseTexto}>{segundosFase}s</Text>}
				</View>
			</View>

			<Text style={styles.ciclosTexto}>Ciclos completos: {ciclos}</Text>

			<View style={styles.timerBotoes}>
				<Pressable
					style={[styles.timerBotao, ativo && styles.timerBotaoPausar]}
					onPress={() => setAtivo(!ativo)}
				>
					<Text style={styles.timerBotaoTexto}>
						{ativo ? 'Pausar guia' : 'Iniciar guia'}
					</Text>
				</Pressable>
				{ciclos > 0 && !ativo && (
					<Pressable
						style={styles.timerBotaoSecundario}
						onPress={() => setCiclos(0)}
					>
						<Text style={styles.timerBotaoSecundarioTexto}>Zerar</Text>
					</Pressable>
				)}
			</View>
		</View>
	);
}

// --- SUBCOMPONENTE DE TEMPORIZADOR ---
function Temporizador({ duracaoMinutos }: { duracaoMinutos: number }) {
	const totalSegundosInicial = duracaoMinutos * 60;
	const [segundosRestantes, setSegundosRestantes] = useState(totalSegundosInicial);
	const [ativo, setAtivo] = useState(false);

	useEffect(() => {
		setSegundosRestantes(duracaoMinutos * 60);
	}, [duracaoMinutos]);

	useEffect(() => {
		if (!ativo) return;

		const intervalo = setInterval(() => {
			setSegundosRestantes((anterior) => {
				if (anterior <= 1) {
					clearInterval(intervalo);
					setAtivo(false);
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
					Alert.alert('Namastê 🪷', 'Tempo da prática concluído!');
					return 0;
				}
				return anterior - 1;
			});
		}, 1000);

		return () => clearInterval(intervalo);
	}, [ativo]);

	function reiniciar() {
		setAtivo(false);
		setSegundosRestantes(totalSegundosInicial);
	}

	const minutos = Math.floor(segundosRestantes / 60);
	const segundos = segundosRestantes % 60;
	const tempoFormatado = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;

	return (
		<View style={styles.timerBox}>
			<Text style={styles.timerTitulo}>Temporizador da Prática</Text>
			<Text style={styles.timerDisplay}>{tempoFormatado}</Text>
			<View style={styles.timerBotoes}>
				<Pressable
					style={[styles.timerBotao, ativo && styles.timerBotaoPausar]}
					onPress={() => setAtivo(!ativo)}
				>
					<Text style={styles.timerBotaoTexto}>
						{ativo ? 'Pausar' : 'Iniciar'}
					</Text>
				</Pressable>
				<Pressable style={styles.timerBotaoSecundario} onPress={reiniciar}>
					<Text style={styles.timerBotaoSecundarioTexto}>Reiniciar</Text>
				</Pressable>
			</View>
		</View>
	);
}