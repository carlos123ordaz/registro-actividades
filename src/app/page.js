'use client';

import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Box,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Fade,
  Grow,
  IconButton,
  useTheme,
  useMediaQuery,
  Snackbar,
  Tooltip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  PlayArrow,
  Stop,
  Assessment,
  Download,
  Timer,
  Close,
  CheckCircle,
  AccessTime,
  Pause,
  SwapHoriz,
  History,
  InfoOutlined,
} from '@mui/icons-material';

const TAREAS = {
  MAIL: "Gestión del correo",
  ACCC: "Actividades comerciales por cliente",
  ACEX: "Actividades comerciales extras",
  SELT: "Selección Técnica",
  ELOF: "Elaboración de Oferta",
  SOPT: "Soporte Técnico a Cliente",
  ADML: "Labores Administrativas",
  ETRX: "Entrenamientos Recibidos",
  REUI: "Reuniones Internas CISAC",
  OTRO: "Otras Tareas",
  PAUSA: "Tiempo sin medir (Ejem: Almuerzo)"
};

const COLORES_TAREAS = {
  MAIL: "#2196F3",
  ACCC: "#4CAF50",
  ACEX: "#00BCD4",
  SELT: "#9C27B0",
  ELOF: "#E91E63",
  SOPT: "#FF9800",
  ADML: "#F44336",
  ETRX: "#FFC107",
  REUI: "#3F51B5",
  OTRO: "#607D8B",
  PAUSA: "#9E9E9E"
};

export default function TimeTracker() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  const [iniciales, setIniciales] = useState('');
  const [iniciado, setIniciado] = useState(false);
  const [tareaActual, setTareaActual] = useState('');
  const [tiempos, setTiempos] = useState({});
  const [tiempoInicio, setTiempoInicio] = useState(null);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [mostrarReporte, setMostrarReporte] = useState(false);
  const [tick, setTick] = useState(0); // Para forzar re-render del tiempo total
  
  // Nuevos estados para UX mejorada
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [tareaPendiente, setTareaPendiente] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, mensaje: '', tipo: 'success' });
  const [historial, setHistorial] = useState([]);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);

  useEffect(() => {
    const tiemposIniciales = {};
    Object.keys(TAREAS).forEach(key => {
      tiemposIniciales[key] = 0;
    });
    setTiempos(tiemposIniciales);
  }, []);

  useEffect(() => {
    let interval;
    if (tareaActual && tiempoInicio) {
      interval = setInterval(() => {
        const ahora = Date.now();
        const diferencia = Math.floor((ahora - tiempoInicio) / 1000);
        setTiempoActual(diferencia);
        setTick(prev => prev + 1); // Forzar actualización del tiempo total
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [tareaActual, tiempoInicio]);

  const iniciarSistema = () => {
    if (iniciales.trim().length >= 2) {
      setIniciado(true);
    }
  };

  const manejarClickTarea = (sigla) => {
    // Si es la misma tarea activa, no hacer nada (prevenir reinicio accidental)
    if (sigla === tareaActual) {
      setSnackbar({ 
        open: true, 
        mensaje: '⏱️ Esta tarea ya está en curso', 
        tipo: 'info' 
      });
      return;
    }
    
    // Si hay una tarea activa con más de 1 minuto, pedir confirmación
    if (tareaActual && tiempoInicio) {
      const tiempoTranscurrido = Math.floor((Date.now() - tiempoInicio) / 1000);
      if (tiempoTranscurrido > 60) {
        setTareaPendiente(sigla);
        setMostrarConfirmacion(true);
        return;
      }
    }
    
    cambiarTarea(sigla);
  };

  const cambiarTarea = (sigla) => {
    const ahora = Date.now();
    
    if (tareaActual && tiempoInicio) {
      const tiempoTranscurrido = Math.floor((ahora - tiempoInicio) / 1000);
      setTiempos(prev => ({
        ...prev,
        [tareaActual]: prev[tareaActual] + tiempoTranscurrido
      }));
      
      // Agregar al historial
      setHistorial(prev => [...prev, {
        tarea: TAREAS[tareaActual],
        sigla: tareaActual,
        duracion: tiempoTranscurrido,
        hora: new Date(tiempoInicio).toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      }]);
    }

    setTareaActual(sigla);
    setTiempoInicio(ahora);
    setTiempoActual(0);
    
    setSnackbar({ 
      open: true, 
      mensaje: `✅ Iniciado: ${TAREAS[sigla]}`, 
      tipo: 'success' 
    });
  };
  
  const confirmarCambioTarea = () => {
    cambiarTarea(tareaPendiente);
    setMostrarConfirmacion(false);
    setTareaPendiente('');
  };

  const detenerTarea = () => {
    if (tareaActual && tiempoInicio) {
      const ahora = Date.now();
      const tiempoTranscurrido = Math.floor((ahora - tiempoInicio) / 1000);
      setTiempos(prev => ({
        ...prev,
        [tareaActual]: prev[tareaActual] + tiempoTranscurrido
      }));
      
      // Agregar al historial
      setHistorial(prev => [...prev, {
        tarea: TAREAS[tareaActual],
        sigla: tareaActual,
        duracion: tiempoTranscurrido,
        hora: new Date(tiempoInicio).toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      }]);
      
      setSnackbar({ 
        open: true, 
        mensaje: '⏸️ Tarea pausada correctamente', 
        tipo: 'success' 
      });
    }
    setTareaActual('');
    setTiempoInicio(null);
    setTiempoActual(0);
  };

  const formatearTiempo = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const segs = segundos % 60;
    return `${horas}h ${minutos}m ${segs}s`;
  };

  const formatearTiempoCorto = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    if (horas > 0) return `${horas}h ${minutos}m`;
    return `${minutos}m`;
  };

  const calcularTiempoTotal = () => {
    let total = Object.values(tiempos).reduce((sum, val) => sum + val, 0);
    if (tareaActual && tiempoInicio) {
      total += tiempoActual;
    }
    return total;
  };

  const exportarCSV = () => {
    const fecha = new Date();
    const fechaStr = `${fecha.getDate()}-${fecha.getMonth() + 1}-${fecha.getFullYear()}`;
    
    if (tareaActual) {
      const ahora = Date.now();
      const tiempoTranscurrido = Math.floor((ahora - tiempoInicio) / 1000);
      const tiemposFinales = {
        ...tiempos,
        [tareaActual]: tiempos[tareaActual] + tiempoTranscurrido
      };
      generarArchivoCSV(fechaStr, tiemposFinales);
    } else {
      generarArchivoCSV(fechaStr, tiempos);
    }
    
    setSnackbar({ 
      open: true, 
      mensaje: '📥 Archivo CSV exportado exitosamente', 
      tipo: 'success' 
    });
  };

  const generarArchivoCSV = (fecha, tiemposFinales) => {
    const headers = ['Fecha', 'Iniciales', ...Object.keys(TAREAS).filter(k => k !== 'PAUSA')];
    const valores = [fecha, iniciales, ...Object.keys(TAREAS).filter(k => k !== 'PAUSA').map(k => tiemposFinales[k])];
    
    const csvContent = headers.join(',') + '\n' + valores.join(',');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `DBHoras_${fecha}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calcular tiempo total de la tarea actual (acumulado + sesión actual)
  const getTiempoTotalTareaActual = () => {
    if (!tareaActual) return 0;
    return (tiempos[tareaActual] || 0) + tiempoActual;
  };
  
  const calcularPorcentaje = (tiempo) => {
    const total = calcularTiempoTotal();
    if (total === 0) return 0;
    return Math.round((tiempo / total) * 100);
  };
  
  const obtenerTareaMasUsada = () => {
    let maxTiempo = 0;
    let tareaMasUsada = '';
    Object.entries(TAREAS).forEach(([sigla, descripcion]) => {
      let tiempo = tiempos[sigla] || 0;
      if (sigla === tareaActual) {
        tiempo += tiempoActual;
      }
      if (tiempo > maxTiempo && sigla !== 'PAUSA') {
        maxTiempo = tiempo;
        tareaMasUsada = descripcion;
      }
    });
    return tareaMasUsada || 'Ninguna';
  };

  if (!iniciado) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 2,
        }}
      >
        <Grow in={true} timeout={800}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, sm: 6 },
              maxWidth: 500,
              width: '100%',
              borderRadius: 3,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}
            >
              <Timer sx={{ fontSize: 40, color: 'white' }} />
            </Box>
            
            <Typography
              variant="h3"
              gutterBottom
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              Registro de Horas
            </Typography>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Sistema de control de tiempo laboral
            </Typography>

            <TextField
              fullWidth
              label="Ingrese sus iniciales"
              variant="outlined"
              value={iniciales}
              onChange={(e) => setIniciales(e.target.value.toUpperCase())}
              placeholder="Ej: FG"
              helperText={
                iniciales.length === 0 
                  ? "Ingrese al menos 2 caracteres" 
                  : iniciales.length === 1 
                  ? "Falta 1 carácter más" 
                  : "✓ Listo para iniciar"
              }
              error={iniciales.length === 1}
              inputProps={{ 
                maxLength: 3,
                style: { 
                  textAlign: 'center', 
                  fontSize: '24px', 
                  fontWeight: 'bold',
                  letterSpacing: '4px'
                }
              }}
              sx={{ mb: 3 }}
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={iniciarSistema}
              disabled={iniciales.length < 2}
              startIcon={<PlayArrow />}
              sx={{
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 600,
                background: iniciales.length >= 2 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : undefined,
                boxShadow: 'none',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                  transform: iniciales.length >= 2 ? 'scale(1.02)' : undefined,
                  boxShadow: 'none',
                },
                transition: 'all 0.3s',
              }}
            >
              Iniciar Sistema
            </Button>
          </Paper>
        </Grow>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', pb: 4 }}>
      <Container maxWidth="xl" sx={{ pt: 3 }}>
        
        {/* Header */}
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: '1px solid #e0e0e0' }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', md: 'center' },
            gap: 2
          }}>
            <Box>
              <Typography variant="h5" fontWeight="600" gutterBottom>
                Registro de Horas
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Usuario: <Chip label={iniciales} size="small" sx={{ ml: 1, fontWeight: 600 }} />
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Tooltip title="Ver historial del día" arrow>
                <Button
                  variant="outlined"
                  startIcon={<History />}
                  onClick={() => setMostrarHistorial(true)}
                  disabled={historial.length === 0}
                  sx={{ boxShadow: 'none' }}
                >
                  Historial ({historial.length})
                </Button>
              </Tooltip>
              <Tooltip title="Ver resumen y estadísticas" arrow>
                <Button
                  variant="outlined"
                  startIcon={<Assessment />}
                  onClick={() => setMostrarReporte(true)}
                  sx={{ boxShadow: 'none' }}
                >
                  Reporte
                </Button>
              </Tooltip>
              <Tooltip title="Descargar registro en CSV" arrow>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  onClick={exportarCSV}
                  color="success"
                  sx={{ boxShadow: 'none' }}
                >
                  Exportar
                </Button>
              </Tooltip>
            </Box>
          </Box>
        </Paper>

        {/* Resumen Rápido */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2, 
              flex: '1 1 250px',
              borderRadius: 2,
              border: '1px solid #e3f2fd',
              bgcolor: '#fafafa',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Timer sx={{ color: '#1976D2', fontSize: 20 }} />
              <Typography variant="caption" fontWeight="600" color="#1565C0">
                TIEMPO TOTAL
              </Typography>
            </Box>
            <Typography variant="h4" fontWeight="700" fontFamily="monospace" color="#0D47A1">
              {formatearTiempoCorto(calcularTiempoTotal())}
            </Typography>
          </Paper>

          <Paper 
            elevation={0} 
            sx={{ 
              p: 2, 
              flex: '1 1 250px',
              borderRadius: 2,
              border: '1px solid #e8f5e9',
              bgcolor: '#fafafa',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircle sx={{ color: '#388E3C', fontSize: 20 }} />
              <Typography variant="caption" fontWeight="600" color="#2E7D32">
                TAREA MÁS USADA
              </Typography>
            </Box>
            <Typography variant="h6" fontWeight="600" color="#1B5E20" noWrap>
              {obtenerTareaMasUsada()}
            </Typography>
          </Paper>

          <Paper 
            elevation={0} 
            sx={{ 
              p: 2, 
              flex: '1 1 250px',
              borderRadius: 2,
              border: '1px solid #fff3e0',
              bgcolor: '#fafafa',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <SwapHoriz sx={{ color: '#F57C00', fontSize: 20 }} />
              <Typography variant="caption" fontWeight="600" color="#EF6C00">
                CAMBIOS DE TAREA
              </Typography>
            </Box>
            <Typography variant="h4" fontWeight="700" fontFamily="monospace" color="#E65100">
              {historial.length}
            </Typography>
          </Paper>
        </Box>

        {/* Tarea Activa */}
        {tareaActual && (
          <Fade in={true}>
            <Paper
              elevation={0}
              sx={{
                mb: 3,
                p: 3,
                borderRadius: 2,
                border: '2px solid #667eea',
                bgcolor: '#f5f7ff',
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Timer sx={{ color: '#667eea' }} />
                    <Typography variant="h6" fontWeight="600" color="#667eea">
                      {TAREAS[tareaActual]}
                    </Typography>
                    <Chip 
                      icon={<CheckCircle sx={{ fontSize: 14 }} />} 
                      label="EN CURSO" 
                      size="small" 
                      sx={{ 
                        bgcolor: '#4CAF50', 
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.7rem'
                      }} 
                    />
                  </Box>
                  <Typography variant="h3" fontWeight="700" fontFamily="monospace" color="#333">
                    {formatearTiempo(getTiempoTotalTareaActual())}
                  </Typography>
                  {tiempos[tareaActual] > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Sesión anterior: {formatearTiempo(tiempos[tareaActual])} | 
                      Sesión actual: {formatearTiempo(tiempoActual)}
                    </Typography>
                  )}
                </Box>
                <Tooltip title="Pausar esta tarea" arrow>
                  <Button
                    size="large"
                    variant="contained"
                    startIcon={<Pause />}
                    onClick={detenerTarea}
                    sx={{ 
                      bgcolor: '#667eea',
                      minWidth: { xs: '100%', sm: '140px' },
                      boxShadow: 'none',
                      '&:hover': {
                        bgcolor: '#5568d3',
                        boxShadow: 'none',
                      }
                    }}
                  >
                    Pausar
                  </Button>
                </Tooltip>
              </Box>
            </Paper>
          </Fade>
        )}

        {/* Grid de Tareas con Flex Wrap */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {Object.entries(TAREAS).map(([sigla, descripcion]) => {
            const tiempoAcumulado = tiempos[sigla] || 0;
            const esActiva = tareaActual === sigla;
            const tiempoMostrar = esActiva ? tiempoAcumulado + tiempoActual : tiempoAcumulado;
            
            return (
              <Grow in={true} timeout={500} key={sigla}>
                <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)', md: '1 1 calc(33.333% - 11px)' } }}>
                  <Tooltip 
                    title={esActiva ? "Esta tarea ya está en curso" : "Clic para iniciar esta tarea"}
                    arrow
                  >
                    <Card
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        height: '100%',
                        borderRadius: 2,
                        border: esActiva ? `2px solid ${COLORES_TAREAS[sigla]}` : '1px solid #e0e0e0',
                        boxShadow: 'none',
                        bgcolor: esActiva ? `${COLORES_TAREAS[sigla]}08` : 'white',
                        '&:hover': {
                          transform: esActiva ? 'none' : 'translateY(-4px)',
                          borderColor: COLORES_TAREAS[sigla],
                          boxShadow: 'none',
                        },
                      }}
                      onClick={() => manejarClickTarea(sigla)}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Chip
                            label={sigla}
                            size="small"
                            sx={{
                              bgcolor: COLORES_TAREAS[sigla],
                              color: 'white',
                              fontWeight: 600,
                              fontSize: '0.75rem'
                            }}
                          />
                          {esActiva && (
                            <Chip
                              icon={<CheckCircle sx={{ fontSize: 14 }} />}
                              label="ACTIVA"
                              size="small"
                              sx={{ 
                                bgcolor: '#4CAF50', 
                                color: 'white',
                                fontWeight: 600,
                                fontSize: '0.7rem'
                              }}
                            />
                          )}
                        </Box>
                        
                        <Typography variant="body1" gutterBottom fontWeight={600} sx={{ minHeight: 48 }}>
                          {descripcion}
                        </Typography>
                        
                        <Divider sx={{ my: 1.5 }} />
                        
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                Tiempo
                              </Typography>
                            </Box>
                            <Typography variant="h6" fontWeight="700" fontFamily="monospace">
                              {formatearTiempoCorto(tiempoMostrar)}
                            </Typography>
                          </Box>
                          {tiempoMostrar > 0 && (
                            <>
                              <LinearProgress 
                                variant="determinate" 
                                value={Math.min(calcularPorcentaje(tiempoMostrar), 100)}
                                sx={{ 
                                  height: 4, 
                                  borderRadius: 2,
                                  bgcolor: `${COLORES_TAREAS[sigla]}15`,
                                  '& .MuiLinearProgress-bar': {
                                    bgcolor: COLORES_TAREAS[sigla],
                                    borderRadius: 2,
                                  }
                                }} 
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontWeight: 500 }}>
                                {calcularPorcentaje(tiempoMostrar)}% del total
                              </Typography>
                            </>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Tooltip>
                </Box>
              </Grow>
            );
          })}
        </Box>

        {/* Dialog Reporte */}
        <Dialog
          open={mostrarReporte}
          onClose={() => setMostrarReporte(false)}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
          PaperProps={{
            sx: { borderRadius: isMobile ? 0 : 2, boxShadow: 'none', border: '1px solid #e0e0e0' }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderBottom: '1px solid #e0e0e0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Assessment sx={{ color: '#667eea' }} />
              <Typography variant="h6" fontWeight="600">
                Resumen del Día
              </Typography>
            </Box>
            <IconButton onClick={() => setMostrarReporte(false)} size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
              {Object.entries(TAREAS).map(([sigla, descripcion]) => {
                let tiempo = tiempos[sigla] || 0;
                if (sigla === tareaActual) {
                  tiempo += tiempoActual;
                }
                const porcentaje = calcularPorcentaje(tiempo);
                
                return (
                  <Paper 
                    key={sigla}
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      flex: '1 1 calc(50% - 8px)',
                      minWidth: { xs: '100%', sm: 'calc(50% - 8px)' },
                      borderLeft: `3px solid ${COLORES_TAREAS[sigla]}`,
                      borderRadius: 1,
                      border: `1px solid ${COLORES_TAREAS[sigla]}30`,
                      bgcolor: `${COLORES_TAREAS[sigla]}05`
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Chip
                        label={sigla}
                        size="small"
                        sx={{ bgcolor: COLORES_TAREAS[sigla], color: 'white', fontWeight: 600, fontSize: '0.7rem' }}
                      />
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body1" fontWeight="700" fontFamily="monospace">
                          {formatearTiempo(tiempo)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                          {porcentaje}% del total
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
                      {descripcion}
                    </Typography>
                    {tiempo > 0 && (
                      <LinearProgress 
                        variant="determinate" 
                        value={porcentaje}
                        sx={{ 
                          height: 6, 
                          borderRadius: 3,
                          bgcolor: `${COLORES_TAREAS[sigla]}20`,
                          '& .MuiLinearProgress-bar': {
                            bgcolor: COLORES_TAREAS[sigla],
                            borderRadius: 3,
                          }
                        }} 
                      />
                    )}
                    {sigla === tareaActual && (
                      <Chip
                        icon={<CheckCircle />}
                        label="En curso"
                        size="small"
                        sx={{ mt: 1, bgcolor: '#4CAF50', color: 'white', fontWeight: 600 }}
                      />
                    )}
                  </Paper>
                );
              })}
            </Box>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                border: '2px solid #667eea',
                bgcolor: '#f5f7ff',
                textAlign: 'center',
              }}
            >
              <Typography variant="body2" gutterBottom fontWeight={600} color="#667eea">
                TIEMPO TOTAL MEDIDO
              </Typography>
              <Typography variant="h3" fontWeight="700" fontFamily="monospace" color="#333">
                {formatearTiempo(calcularTiempoTotal())}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontWeight: 500 }}>
                Tarea más utilizada: {obtenerTareaMasUsada()}
              </Typography>
            </Paper>
          </DialogContent>

          <DialogActions sx={{ p: 2, borderTop: '1px solid #e0e0e0' }}>
            <Button onClick={() => setMostrarReporte(false)} variant="outlined" sx={{ boxShadow: 'none' }}>
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Confirmación Cambio de Tarea */}
        <Dialog
          open={mostrarConfirmacion}
          onClose={() => setMostrarConfirmacion(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2, boxShadow: 'none', border: '1px solid #e0e0e0' }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            borderBottom: '1px solid #e0e0e0'
          }}>
            <InfoOutlined sx={{ color: '#FF9800' }} />
            <Typography variant="h6" fontWeight="600">
              ¿Cambiar de tarea?
            </Typography>
          </DialogTitle>
          
          <DialogContent sx={{ mt: 2 }}>
            <Typography variant="body2" gutterBottom fontWeight={500}>
              Actualmente estás trabajando en:
            </Typography>
            <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5', borderRadius: 1, border: '1px solid #e0e0e0' }}>
              <Typography variant="body1" fontWeight="600">
                {TAREAS[tareaActual]}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tiempo en esta sesión: {formatearTiempo(tiempoActual)}
              </Typography>
            </Paper>
            <Typography variant="body2" gutterBottom fontWeight={500}>
              ¿Deseas cambiar a:
            </Typography>
            <Paper elevation={0} sx={{ p: 2, bgcolor: '#e8f5e9', borderRadius: 1, border: '1px solid #c8e6c9' }}>
              <Typography variant="body1" fontWeight="600">
                {TAREAS[tareaPendiente]}
              </Typography>
            </Paper>
            <Alert severity="info" sx={{ mt: 2, boxShadow: 'none' }}>
              El tiempo actual se guardará automáticamente antes de cambiar.
            </Alert>
          </DialogContent>

          <DialogActions sx={{ p: 2, borderTop: '1px solid #e0e0e0' }}>
            <Button onClick={() => setMostrarConfirmacion(false)} variant="outlined" sx={{ boxShadow: 'none' }}>
              Cancelar
            </Button>
            <Button 
              onClick={confirmarCambioTarea} 
              variant="contained" 
              startIcon={<SwapHoriz />}
              sx={{ boxShadow: 'none' }}
            >
              Cambiar tarea
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Historial */}
        <Dialog
          open={mostrarHistorial}
          onClose={() => setMostrarHistorial(false)}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
          PaperProps={{
            sx: { borderRadius: isMobile ? 0 : 2, boxShadow: 'none', border: '1px solid #e0e0e0' }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderBottom: '1px solid #e0e0e0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <History sx={{ color: '#667eea' }} />
              <Typography variant="h6" fontWeight="600">
                Historial del Día
              </Typography>
            </Box>
            <IconButton onClick={() => setMostrarHistorial(false)} size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          
          <DialogContent sx={{ mt: 2 }}>
            {historial.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <History sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.2 }} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 2 }} fontWeight={500}>
                  No hay historial aún
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Comienza a registrar tiempo para ver tu historial aquí
                </Typography>
              </Box>
            ) : (
              <>
                <Alert severity="info" sx={{ mb: 2, boxShadow: 'none' }}>
                  Mostrando {historial.length} cambio{historial.length !== 1 ? 's' : ''} de tarea realizados hoy
                </Alert>
                <List>
                  {historial.map((entrada, index) => (
                    <React.Fragment key={index}>
                      <ListItem
                        sx={{
                          bgcolor: index % 2 === 0 ? '#fafafa' : 'white',
                          borderRadius: 1,
                          mb: 1,
                          border: '1px solid #f0f0f0'
                        }}
                      >
                        <ListItemIcon>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              bgcolor: COLORES_TAREAS[entrada.sigla],
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontWeight: 700,
                              fontSize: '0.7rem'
                            }}
                          >
                            {entrada.sigla}
                          </Box>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body1" fontWeight="600">
                              {entrada.tarea}
                            </Typography>
                          }
                          secondary={
                            <Box sx={{ mt: 0.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Chip
                                icon={<AccessTime />}
                                label={entrada.hora}
                                size="small"
                              />
                              <Chip
                                icon={<Timer />}
                                label={formatearTiempoCorto(entrada.duracion)}
                                size="small"
                                color="primary"
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              </>
            )}
          </DialogContent>

          <DialogActions sx={{ p: 2, borderTop: '1px solid #e0e0e0' }}>
            <Button onClick={() => setMostrarHistorial(false)} variant="outlined" sx={{ boxShadow: 'none' }}>
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar para notificaciones */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setSnackbar({ ...snackbar, open: false })} 
            severity={snackbar.tipo}
            variant="filled"
            sx={{ width: '100%', boxShadow: 'none' }}
          >
            {snackbar.mensaje}
          </Alert>
        </Snackbar>

      </Container>
    </Box>
  );
}