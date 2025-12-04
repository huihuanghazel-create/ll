import React, { useState, useCallback } from 'react';
import CameraCapture from './components/CameraCapture';
import ResultView from './components/ResultView';
import { identifyImage } from './services/gemini';
import { AppState } from './types';
import { CameraIcon, UploadIcon, ScanIcon, SparklesIcon } from './components/Icons';

function App() {
  const [state, setState] = useState<AppState>({
    view: 'home',
    imageSrc: null,
    result: null,
    error: null,
  });

  const handleStartCamera = () => {
    setState(prev => ({ ...prev, view: 'camera', error: null }));
  };

  const handleImageSelected = async (imageSrc: string) => {
    setState(prev => ({ 
      ...prev, 
      view: 'processing', 
      imageSrc, 
      error: null 
    }));

    try {
      const result = await identifyImage(imageSrc);
      setState(prev => ({ 
        ...prev, 
        view: 'result', 
        result 
      }));
    } catch (error: any) {
      console.error(error);
      setState(prev => ({ 
        ...prev, 
        view: 'error', 
        error: error.message || '哎呀，识别失败了，再试一次吧！'
      }));
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      handleImageSelected(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Global Drop Handler to prevent browser from opening the file
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
      e.dataTransfer.clearData();
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const resetApp = useCallback(() => {
    setState({
      view: 'home',
      imageSrc: null,
      result: null,
      error: null,
    });
  }, []);

  const renderContent = () => {
    switch (state.view) {
      case 'camera':
        return (
          <div className="h-[80vh] w-full max-w-md mx-auto">
            <CameraCapture 
              onCapture={handleImageSelected} 
              onClose={() => setState(prev => ({ ...prev, view: 'home' }))} 
            />
          </div>
        );

      case 'processing':
        return (
          <div className="flex flex-col items-center justify-center p-8 text-center animate-fade-in">
            <div className="relative mb-8">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center border-8 border-indigo-100 shadow-xl">
                 <SparklesIcon className="text-yellow-400 w-16 h-16 animate-pulse" />
              </div>
              <div className="absolute -top-2 -right-2 w-10 h-10 bg-pink-400 rounded-full animate-bounce"></div>
              <div className="absolute -bottom-2 -left-2 w-8 h-8 bg-sky-400 rounded-full animate-bounce delay-150"></div>
            </div>
            <h2 className="text-3xl font-bold text-indigo-900 mb-3 animate-pulse">正在动脑筋...</h2>
            <p className="text-indigo-500 font-medium text-lg">Gemini 正在翻阅百科全书 📖</p>
          </div>
        );

      case 'result':
        if (state.result && state.imageSrc) {
          return (
            <ResultView 
              result={state.result} 
              imageSrc={state.imageSrc} 
              onReset={resetApp} 
            />
          );
        }
        return null;

      case 'error':
        return (
          <div className="max-w-md mx-auto text-center p-8 bg-white rounded-[2.5rem] shadow-xl border-4 border-white animate-fade-in">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">🥺</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">哎呀，出错了</h3>
            <p className="text-gray-500 mb-8 font-medium">{state.error}</p>
            <button 
              onClick={resetApp}
              className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition shadow-lg hover:-translate-y-1"
            >
              返回主页
            </button>
          </div>
        );

      case 'home':
      default:
        return (
          <div className="max-w-md mx-auto w-full animate-fade-in">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center p-6 mb-6 bg-white rounded-full shadow-xl border-4 border-yellow-200 transform rotate-3 hover:rotate-6 transition">
                <ScanIcon size={48} className="text-indigo-600" />
              </div>
              <h1 className="text-5xl font-extrabold text-indigo-900 mb-3 tracking-tight drop-shadow-sm">
                奇妙万物百科
              </h1>
              <p className="text-xl text-indigo-500 font-medium bg-white/50 inline-block px-4 py-1 rounded-full">
                ✨ 拍一拍，认识世界 ✨
              </p>
            </div>

            <div className="space-y-6 px-4">
              <button
                onClick={handleStartCamera}
                className="group w-full flex items-center justify-center space-x-4 p-6 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 rounded-[2rem] shadow-[0_8px_0_rgb(202,138,4)] hover:shadow-[0_4px_0_rgb(202,138,4)] hover:translate-y-1 active:translate-y-2 active:shadow-none transition-all"
              >
                <div className="bg-white/30 p-2 rounded-full">
                    <CameraIcon className="w-8 h-8" />
                </div>
                <span className="text-2xl font-bold">拍摄照片 📸</span>
              </button>

              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <button
                  className="w-full flex items-center justify-center space-x-4 p-6 bg-white text-indigo-500 rounded-[2rem] border-4 border-indigo-100 group-hover:border-indigo-300 group-hover:bg-indigo-50 transition-all shadow-[0_4px_0_rgb(224,231,255)] group-active:translate-y-1 group-active:shadow-none"
                >
                  <UploadIcon className="w-8 h-8" />
                  <span className="text-xl font-bold">从相册上传 🖼️</span>
                </button>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-6 px-2 opacity-80">
              <div className="text-center transform hover:-translate-y-2 transition duration-300">
                 <div className="bg-green-100 rounded-full p-4 mb-3 mx-auto w-16 h-16 flex items-center justify-center text-3xl shadow-md border-2 border-white">🌿</div>
                 <span className="text-sm text-green-700 font-bold bg-green-50 px-3 py-1 rounded-full">植物</span>
              </div>
              <div className="text-center transform hover:-translate-y-2 transition duration-300">
                 <div className="bg-orange-100 rounded-full p-4 mb-3 mx-auto w-16 h-16 flex items-center justify-center text-3xl shadow-md border-2 border-white">🐼</div>
                 <span className="text-sm text-orange-700 font-bold bg-orange-50 px-3 py-1 rounded-full">动物</span>
              </div>
              <div className="text-center transform hover:-translate-y-2 transition duration-300">
                 <div className="bg-purple-100 rounded-full p-4 mb-3 mx-auto w-16 h-16 flex items-center justify-center text-3xl shadow-md border-2 border-white">🏰</div>
                 <span className="text-sm text-purple-700 font-bold bg-purple-50 px-3 py-1 rounded-full">建筑</span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <header className="py-4 px-6 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer bg-white px-4 py-2 rounded-full shadow-sm border border-yellow-100" 
            onClick={resetApp}
          >
            <span className="text-2xl">👀</span>
            <span className="font-bold text-lg tracking-tight text-indigo-900">Lens AI</span>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-start pt-4 pb-12 p-4 sm:p-6 w-full max-w-4xl mx-auto">
        {renderContent()}
      </main>

      <footer className="py-6 text-center text-indigo-300 text-sm font-medium">
        <p>🧠 Powered by Gemini • Made for Kids 🎈</p>
      </footer>
    </div>
  );
}

export default App;