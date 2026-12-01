
import Head from "next/head";
import Script from "next/script";
import Interface from '../components/Interface.js';

const Index = () => {
    return (
        <div>
            <Head>
                <title>Tornado Cash Tutorial</title>
            </Head>
            <link rel="stylesheet" href="/css/bootstrap.min.css"></link>
            <Script src="/js/snarkjs.min.js" />
            <Interface />
        </div>
    )
};

export default Index;