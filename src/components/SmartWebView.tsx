import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, View, Text, Platform, Alert } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SmartWebViewProps {
  url: string;
}

const STORAGE_KEY = '@watch_active_status';

const SmartWebView: React.FC<SmartWebViewProps> = ({ url }) => {
  const webViewRef = useRef<WebView>(null);
  const [currentUrl, setCurrentUrl] = useState(url);
  const [isActivated, setIsActivated] = useState(false);

  // Sync prop with state and WebView
  useEffect(() => {
    if (url !== currentUrl) {
      setCurrentUrl(url);
      // Se a prop mudar, forçamos o WebView a ir para a nova URL
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`window.location.href = '${url}';`);
      }
    }
  }, [url]);

  // Inicialização (apenas uma vez)
  useEffect(() => {
    const initialize = async () => {
      try {
        const savedStatus = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedStatus === 'true') {
          console.log('[SmartWebView] Estado recuperado: ATIVADO');
          setIsActivated(true);
        }
      } catch (error) {
        console.error('[SmartWebView] Erro na inicialização:', error);
      }
    };
    initialize();
  }, []);

  // Monitoramento de Ativação via URL
  useEffect(() => {
    if (currentUrl.includes('activated=true') && !isActivated) {
      console.log('[SmartWebView] Ativação detectada na URL!');
      setIsActivated(true);
      AsyncStorage.setItem(STORAGE_KEY, 'true');
    }
  }, [currentUrl, isActivated]);

  const injectedJavaScript = `
    (function() {
      const KEY = 'watch_active_status';
      function checkAndNotify() {
        const url = window.location.href;
        const params = new URLSearchParams(window.location.search);
        if (params.get('activated') === 'true') {
          localStorage.setItem(KEY, 'true');
        }
        const isActive = localStorage.getItem(KEY) === 'true';
        const status = { 
          type: 'WATCH_STATUS', 
          activated: isActive, 
          url: url,
          connection: navigator.onLine ? 'online' : 'offline' 
        };
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(status));
        }
      }
      const originalPushState = history.pushState;
      history.pushState = function() {
        originalPushState.apply(history, arguments);
        setTimeout(checkAndNotify, 200);
      };
      const originalReplaceState = history.replaceState;
      history.replaceState = function() {
        originalReplaceState.apply(history, arguments);
        setTimeout(checkAndNotify, 200);
      };
      window.addEventListener('popstate', checkAndNotify);
      window.addEventListener('load', checkAndNotify);
      setInterval(checkAndNotify, 2000);
      checkAndNotify();
    })();
    true;
  `;

  const handleMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'WATCH_STATUS') {
        setCurrentUrl(data.url);
        if (data.activated && !isActivated) {
          setIsActivated(true);
          await AsyncStorage.setItem(STORAGE_KEY, 'true');
        }
        if (data.activated && !data.url.includes('activated=true')) {
          const targetUrl = data.url.includes('?') ? `${data.url}&activated=true` : `${data.url}?activated=true`;
          webViewRef.current?.injectJavaScript(`window.location.href = '${targetUrl}';`);
        }
      }
    } catch (e) {
      // Ignora mensagens não-JSON
    }
  };

  const onNavigationStateChange = (navState: WebViewNavigation) => {
    setCurrentUrl(navState.url);
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webview}
        onMessage={handleMessage}
        onNavigationStateChange={onNavigationStateChange}
        onLoadEnd={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          setCurrentUrl(nativeEvent.url);
        }}
        injectedJavaScript={injectedJavaScript}
        // UserAgent Chrome for Android (Padrão moderno)
        userAgent="Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

        // Configurações de Persistência e Performance
        domStorageEnabled={true}
        javaScriptEnabled={true}
        cacheMode="LOAD_NO_CACHE" // Garante que o conteúdo seja sempre fresco (real-time)
        incognito={false}

        // Mídia e Hardware
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
        androidLayerType="hardware"

        // Configurações Avançadas
        geolocationEnabled={true}
        thirdPartyCookiesEnabled={true}
        sharedCookiesEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true} // Importante para sites não responsivos
        textZoom={100} // Forçar zoom padrão

        // Debug
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('[SmartWebView] Erro de carregamento:', nativeEvent);
        }}
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('[SmartWebView] Erro HTTP:', nativeEvent);
        }}

        // Android Específico
        {...(Platform.OS === 'android' && {
          allowFileAccess: true,
          allowFileAccessFromFileURLs: true,
          allowUniversalAccessFromFileURLs: true,
          setSupportMultipleWindows: true, // Habilitar múltiplas janelas (popups)
          mixedContentMode: 'always', // Permitir conteúdo misto (HTTP/HTTPS) para garantir carregamento
        })}

        // iOS Específico
        {...(Platform.OS === 'ios' && {
          allowsBackForwardNavigationGestures: true,
          bounces: false,
        })}
      />

      {/* Debug badge em desenvolvimento */}
      {__DEV__ && isActivated && (
        <View style={styles.debugBadge}>
          <View style={styles.activeBadge} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  debugBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 9999,
  },
  activeBadge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00ff00',
    elevation: 5,
  },
});

export default SmartWebView;
