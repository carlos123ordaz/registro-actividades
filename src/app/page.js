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
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [tareaActual, tiempoInicio]);

  const iniciarSistema = () => {
    if (iniciales.trim().length >= 2) {
      setIniciado(true);
    }
  };

  const cambiarTarea = (sigla) => {
    const ahora = Date.now();
    
    if (tareaActual && tiempoInicio) {
      const tiempoTranscurrido = Math.floor((ahora - tiempoInicio) / 1000);
      setTiempos(prev => ({
        ...prev,
        [tareaActual]: prev[tareaActual] + tiempoTranscurrido
      }));
    }

    setTareaActual(sigla);
    setTiempoInicio(ahora);
    setTiempoActual(0);
  };

  const detenerTarea = () => {
    if (tareaActual && tiempoInicio) {
      const ahora = Date.now();
      const tiempoTranscurrido = Math.floor((ahora - tiempoInicio) / 1000);
      setTiempos(prev => ({
        ...prev,
        [tareaActual]: prev[tareaActual] + tiempoTranscurrido
      }));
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
            elevation={24}
            sx={{
              p: { xs: 4, sm: 6 },
              maxWidth: 500,
              width: '100%',
              borderRadius: 4,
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
                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
              }}
            >
              <Timer sx={{ fontSize: 40, color: 'white' }} />
            </Box>
            
            <Typography
              variant="h3"
              gutterBottom
              sx={{
                fontWeight: 800,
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
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                  transform: 'scale(1.02)',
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
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', pb: 4 }}>
      <Container maxWidth="xl" sx={{ pt: 3 }}>
        
        {/* Header */}
        <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', md: 'center' },
            gap: 2
          }}>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Registro de Horas
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Usuario: <Chip label={iniciales} color="primary" size="small" sx={{ ml: 1 }} />
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Button
                variant="outlined"
                startIcon={<Assessment />}
                onClick={() => setMostrarReporte(true)}
                fullWidth={isMobile}
              >
                {isMobile ? 'Ver' : 'Ver Reporte'}
              </Button>
              <Button
                variant="contained"
                startIcon={<Download />}
                onClick={exportarCSV}
                color="success"
                fullWidth={isMobile}
              >
                {isMobile ? 'CSV' : 'Exportar CSV'}
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Tarea Activa */}
        {tareaActual && (
          <Fade in={true}>
            <Alert
              severity="info"
              icon={<Timer sx={{ fontSize: 32 }} />}
              sx={{
                mb: 3,
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                '& .MuiAlert-icon': { color: 'white' },
              }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  variant="outlined"
                  startIcon={<Stop />}
                  onClick={detenerTarea}
                  sx={{ 
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)'
                    }
                  }}
                >
                  Detener
                </Button>
              }
            >
              <Typography variant="h6" fontWeight="bold">
                {TAREAS[tareaActual]}
              </Typography>
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  Tiempo Total Acumulado
                </Typography>
                <Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'monospace' }}>
                  {formatearTiempo(getTiempoTotalTareaActual())}
                </Typography>
              </Box>
              {tiempos[tareaActual] > 0 && (
                <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Sesión anterior: {formatearTiempo(tiempos[tareaActual])} | 
                    Sesión actual: {formatearTiempo(tiempoActual)}
                  </Typography>
                </Box>
              )}
            </Alert>
          </Fade>
        )}

        {/* Grid de Tareas */}
        <Grid container spacing={2}>
          {Object.entries(TAREAS).map(([sigla, descripcion]) => {
            const tiempoAcumulado = tiempos[sigla] || 0;
            const esActiva = tareaActual === sigla;
            const tiempoMostrar = esActiva ? tiempoAcumulado + tiempoActual : tiempoAcumulado;
            
            return (
              <Grid item xs={12} sm={6} md={4} key={sigla}>
                <Grow in={true} timeout={500}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      height: '100%',
                      borderRadius: 3,
                      border: esActiva ? `3px solid ${COLORES_TAREAS[sigla]}` : '1px solid #e0e0e0',
                      boxShadow: esActiva ? `0 8px 24px ${COLORES_TAREAS[sigla]}40` : 2,
                      bgcolor: esActiva ? `${COLORES_TAREAS[sigla]}10` : 'white',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: `0 12px 32px ${COLORES_TAREAS[sigla]}30`,
                      },
                    }}
                    onClick={() => cambiarTarea(sigla)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                        <Chip
                          label={sigla}
                          size="small"
                          sx={{
                            bgcolor: COLORES_TAREAS[sigla],
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                        {esActiva && (
                          <Chip
                            icon={<CheckCircle />}
                            label="ACTIVA"
                            size="small"
                            color="success"
                          />
                        )}
                      </Box>
                      
                      <Typography variant="h6" gutterBottom fontWeight={600}>
                        {descripcion}
                      </Typography>
                      
                      <Divider sx={{ my: 1.5 }} />
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccessTime sx={{ fontSize: 20, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            Tiempo
                          </Typography>
                        </Box>
                        <Typography variant="h6" fontWeight="bold" fontFamily="monospace">
                          {formatearTiempoCorto(tiempoMostrar)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grow>
              </Grid>
            );
          })}
        </Grid>

        {/* Dialog Reporte */}
        <Dialog
          open={mostrarReporte}
          onClose={() => setMostrarReporte(false)}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
          PaperProps={{
            sx: { borderRadius: isMobile ? 0 : 3 }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Assessment />
              <Typography variant="h6" fontWeight="bold">
                Resumen del Día
              </Typography>
            </Box>
            <IconButton onClick={() => setMostrarReporte(false)} sx={{ color: 'white' }}>
              <Close />
            </IconButton>
          </DialogTitle>
          
          <DialogContent sx={{ mt: 2 }}>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {Object.entries(TAREAS).map(([sigla, descripcion]) => {
                let tiempo = tiempos[sigla] || 0;
                if (sigla === tareaActual) {
                  tiempo += tiempoActual;
                }
                return (
                  <Grid item xs={12} sm={6} key={sigla}>
                    <Paper 
                      elevation={2} 
                      sx={{ 
                        p: 2, 
                        borderLeft: `4px solid ${COLORES_TAREAS[sigla]}`,
                        borderRadius: 2
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Chip
                          label={sigla}
                          size="small"
                          sx={{ bgcolor: COLORES_TAREAS[sigla], color: 'white', fontWeight: 'bold' }}
                        />
                        <Typography variant="h6" fontWeight="bold" fontFamily="monospace">
                          {formatearTiempo(tiempo)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {descripcion}
                      </Typography>
                      {sigla === tareaActual && (
                        <Chip
                          icon={<CheckCircle />}
                          label="En curso"
                          size="small"
                          color="success"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>

            <Paper
              elevation={4}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" gutterBottom>
                Tiempo Total Medido
              </Typography>
              <Typography variant="h3" fontWeight="bold" fontFamily="monospace">
                {formatearTiempo(calcularTiempoTotal())}
              </Typography>
            </Paper>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setMostrarReporte(false)} variant="outlined">
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>

      </Container>
    </Box>
  );
}