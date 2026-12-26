import {QueryClient,MutationCache,QueryCache} from '@tanstack/react-query';
import {toast} from '@/components/ui/use-toast';
const report=error=>toast({title:'Unable to complete request',description:error.message,variant:'destructive'});
export const queryClientInstance=new QueryClient({queryCache:new QueryCache({onError:report}),mutationCache:new MutationCache({onError:report}),defaultOptions:{queries:{refetchOnWindowFocus:true,refetchOnReconnect:true,retry:1}}});
