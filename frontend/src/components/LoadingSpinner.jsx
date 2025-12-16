const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-f1-red"></div>
        <p className="mt-4 text-slate-400">Carregando dados da F1...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;

