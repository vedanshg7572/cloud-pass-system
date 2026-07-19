import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { ArrowLeft, Download, Eye, Ticket, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MyPass = () => {
  const { user } = useContext(AuthContext);
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // QR Modal State
  const [selectedPass, setSelectedPass] = useState(null);

  const fetchPasses = async () => {
    try {
      const res = await api.get('/my-pass');
      if (res.data.success) {
        setPasses(res.data.passes);
      }
    } catch (error) {
      console.error('Failed to retrieve passes:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 text-left max-w-4xl mx-auto">
        <Skeleton className="h-8 w-40 rounded" />
        <CardSkeleton />
      </div>
    );
  }

  const activePasses = passes.filter((p) => p.status === 'approved');
  const pastPasses = passes.filter((p) => p.status !== 'approved');

  return (
    <div className="flex flex-col gap-8 text-left max-w-4xl mx-auto">
      {/* Header and Back navigation */}
      <div className="flex flex-col gap-2">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-650 dark:text-indigo-400 hover:opacity-85 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          My Transit passes
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Inspect, present QR scanners, or download print-ready PDF files of your cards.
        </p>
      </div>

      {/* Active Pass Section */}
      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-slate-700 dark:text-slate-350">
          Active Pass Credentials
        </h2>

        {activePasses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activePasses.map((pass) => (
              <div
                key={pass._id}
                className="relative overflow-hidden rounded-2xl border border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between"
              >
                {/* Accent Background Top line */}
                <div className="h-1.5 bg-indigo-600 w-full" />
                
                <div className="p-6 flex flex-col gap-5">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Ticket className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase">
                        {pass.passType} Pass
                      </span>
                    </div>
                    <Badge status={pass.status} />
                  </div>

                  {/* Core Pass Meta specs */}
                  <div className="flex flex-col gap-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-450 dark:text-slate-500 font-semibold uppercase">Pass ID:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200">{pass.passId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-455 dark:text-slate-500 font-semibold uppercase">Transit Route:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200">{pass.route}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-455 dark:text-slate-500 font-semibold uppercase">Valid Until:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {new Date(pass.validTo).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Print and QR view buttons */}
                  <div className="flex gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-1">
                    <Button
                      variant="primary"
                      onClick={() => setSelectedPass(pass)}
                      className="flex-1 text-xs py-2"
                    >
                      <Eye className="w-4 h-4 mr-1.5" />
                      Present QR Code
                    </Button>
                    {pass.pdfUrl && (
                      <a href={pass.pdfUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button variant="outline" className="w-full text-xs py-2">
                          <Download className="w-4 h-4 mr-1.5" />
                          Download PDF
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-900 text-slate-400 dark:text-slate-600 text-xs py-8 text-center">
            No active transit credentials found.
          </div>
        )}
      </div>

      {/* History Log Section */}
      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-slate-700 dark:text-slate-350">
          Application & Past Pass History
        </h2>

        {pastPasses.length > 0 ? (
          <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900/40">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-500">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Pass ID</th>
                    <th className="px-6 py-3 font-semibold">Type</th>
                    <th className="px-6 py-3 font-semibold">Route</th>
                    <th className="px-6 py-3 font-semibold">Duration</th>
                    <th className="px-6 py-3 font-semibold">Price</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900/10">
                  {pastPasses.map((pass) => (
                    <tr key={pass._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/20">
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {pass.passId}
                      </td>
                      <td className="px-6 py-4 capitalize">{pass.passType}</td>
                      <td className="px-6 py-4 truncate max-w-[150px]">{pass.route}</td>
                      <td className="px-6 py-4 capitalize">{pass.duration}</td>
                      <td className="px-6 py-4 font-medium text-slate-750 dark:text-slate-300">
                        ${pass.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge status={pass.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-900 text-slate-400 dark:text-slate-600 text-xs py-8 text-center">
            No history logs found.
          </div>
        )}
      </div>

      {/* QR Presenter Modal overlay */}
      <Modal
        isOpen={!!selectedPass}
        onClose={() => setSelectedPass(null)}
        title={`Scan Pass ID: ${selectedPass?.passId}`}
      >
        <div className="flex flex-col items-center gap-6 py-6 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal max-w-xs">
            Present this cryptographically signed code to the bus conductor scanner terminal upon boarding.
          </p>

          {selectedPass?.qrCodeUrl ? (
            <div className="p-4 bg-white rounded-2xl border border-slate-100 dark:border-slate-800 shadow-lg">
              <img
                src={selectedPass.qrCodeUrl}
                alt="Verification QR code"
                className="w-48 h-48 object-contain"
              />
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-400">
              QR Code asset not generated.
            </div>
          )}

          <div className="flex flex-col gap-1 w-full bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl text-xs max-w-sm">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Authorized Route:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{selectedPass?.route}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-slate-400 font-semibold uppercase">Expiration:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {selectedPass?.validTo ? new Date(selectedPass.validTo).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>

          <Button variant="outline" onClick={() => setSelectedPass(null)} className="w-full max-w-sm mt-2">
            Close Panel
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default MyPass;
