"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "./ui/button";

interface ErrorStateProps {
    message: string;
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
            <h3 className="text-lg font-semibold text-brand-navy">
                Une erreur est survenue
            </h3>
            <p className="text-sm text-brand-gray">{message}</p>
            {onRetry && (
                <Button
                    variant="outline"
                    onClick={onRetry}
                    className="mt-2"
                >
                    Réessayer
                </Button>
            )}
        </div>
    );
}