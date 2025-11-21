/**
 * Error Boundary Component
 *
 * Catches React errors in child components and displays a fallback UI.
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text } from 'react-native';
import { YStack, Button } from 'tamagui';
import { logger } from '@/utils/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logger.error('ErrorBoundary', 'Caught error in component tree', {
      error,
      componentStack: errorInfo.componentStack,
    });
  }

  resetError = (): void => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <YStack
          flex={1}
          backgroundColor="$background"
          justifyContent="center"
          alignItems="center"
          padding="$6"
          gap="$4"
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: '700',
              color: '#EDEDEF',
              marginBottom: 8,
            }}
          >
            エラーが発生しました
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: '#8A8F98',
              textAlign: 'center',
              marginBottom: 16,
            }}
          >
            申し訳ありません。予期しないエラーが発生しました。
          </Text>
          {__DEV__ && this.state.error && (
            <Text
              style={{
                fontSize: 12,
                color: '#FF4136',
                fontFamily: 'monospace',
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              {this.state.error.message}
            </Text>
          )}
          <Button onPress={this.resetError} backgroundColor="$accent" color="white">
            再試行
          </Button>
        </YStack>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
